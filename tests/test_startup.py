"""Startup speed: background warm-up, non-blocking chat check, stale-while-revalidate."""
import threading
import time

from fakes import FakeData
from fastapi.testclient import TestClient
from test_api import EchoAgent

from fbb.api import create_app
from fbb.api.services import ChatSessions, ChatStatus, LeagueService
from fbb.engine import Engine


class Clock:
    def __init__(self):
        self.now = 0.0

    def __call__(self):
        return self.now


def factory_counting(builds, gate=None):
    def factory(cfg):
        if gate:
            gate.wait(5)
        builds.append(cfg)
        data = FakeData()
        data.cfg = cfg
        return Engine(data)

    return factory


def wait_for(cond, timeout=5):
    end = time.time() + timeout
    while time.time() < end:
        if cond():
            return True
        time.sleep(0.01)
    return cond()


def test_warm_builds_default_snapshot_once_for_concurrent_requests():
    builds, gate = [], threading.Event()
    service = LeagueService(FakeData().cfg, factory=factory_counting(builds, gate))
    t = service.warm()
    results = []
    req = threading.Thread(target=lambda: results.append(service.snapshot()))
    req.start()
    gate.set()
    t.join(5)
    req.join(5)
    assert len(builds) == 1
    assert service.snapshot() is results[0]


def test_warm_swallows_upstream_errors():
    def broken(cfg):
        raise RuntimeError("espn down")

    service = LeagueService(FakeData().cfg, factory=broken)
    service.warm().join(5)  # no exception escapes the thread


def test_create_app_warms_only_when_asked():
    builds = []
    service = LeagueService(FakeData().cfg, factory=factory_counting(builds))
    create_app(service, ChatSessions(EchoAgent), chat_enabled=True, web_dist=None, allowed_hosts=["testserver"],
               warm=True)
    assert wait_for(lambda: len(builds) == 1)


def test_chat_check_does_not_block_and_waits_for_verdict():
    gate = threading.Event()
    started = time.time()
    status = ChatStatus(check=lambda: gate.wait(5) or True)
    assert time.time() - started < 1
    assert status.enabled is True  # optimistic while checking
    gate.set()
    assert status.wait(5) is True


def test_chat_check_failure_disables_chat():
    status = ChatStatus(check=lambda: False)
    assert status.wait(5) is False
    assert status.enabled is False


def test_create_app_does_not_block_on_chat_check(monkeypatch):
    gate = threading.Event()
    import fbb.agent as agent

    monkeypatch.setattr(agent, "subscription_ready", lambda: gate.wait(5) and False)
    service = LeagueService(FakeData().cfg, factory=factory_counting([]))
    started = time.time()
    app = create_app(service, ChatSessions(EchoAgent), web_dist=None, allowed_hosts=["testserver"], warm=False)
    assert time.time() - started < 1
    client = TestClient(app)
    assert client.get("/api/meta").json()["chat_enabled"] is True  # pending: shown as available
    gate.set()
    assert wait_for(lambda: client.get("/api/meta").json()["chat_enabled"] is False)


def test_stale_snapshot_served_while_refreshing_in_background():
    builds, clock = [], Clock()
    service = LeagueService(FakeData().cfg, factory=factory_counting(builds), ttl=100, clock=clock)
    first = service.snapshot()
    clock.now = 150  # past the TTL
    gate = threading.Event()
    service._factory = factory_counting(builds, gate)
    assert service.snapshot() is first  # served stale, not blocked
    assert service.snapshot() is first  # still only one refresh in flight
    gate.set()
    assert wait_for(lambda: len(builds) == 2)
    assert wait_for(lambda: service.snapshot() is not first)
    assert len(builds) == 2


def test_failed_background_refresh_keeps_stale_snapshot():
    clock = Clock()
    service = LeagueService(FakeData().cfg, factory=factory_counting([]), ttl=100, clock=clock)
    first = service.snapshot()
    clock.now = 150

    def broken(cfg):
        raise RuntimeError("espn down")

    service._factory = broken
    assert service.snapshot() is first
    assert wait_for(lambda: not service._revalidating)
    assert service.snapshot() is first


def test_explicit_refresh_and_very_old_snapshots_rebuild_synchronously():
    builds, clock = [], Clock()
    service = LeagueService(FakeData().cfg, factory=factory_counting(builds), ttl=100, clock=clock)
    first = service.snapshot()
    service.refresh()
    assert service.snapshot() is not first
    second = service.snapshot()
    clock.now = 100 * 6 + 1  # beyond the stale limit
    assert service.snapshot() is not second
    assert len(builds) == 3
