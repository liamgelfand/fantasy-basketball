"""Waivers, pickup scoring, same-day simulation, lineup swaps, trade spots, Today panel, league notes, AI prompts."""
import datetime as dt
import random
from types import SimpleNamespace

import pytest
from fakes import FakeData, make_player, streaming_league
from fastapi.testclient import TestClient
from test_api import make_app

from fbb import agent as agent_mod
from fbb import notes
from fbb.agent import AI_REPORT_PROMPT, SYSTEM_PROMPT, FantasyAgent
from fbb.analysis import plan_moves
from fbb.api.services import LeagueService
from fbb.engine import HELPS_NOW_CATS, MAX_MOVE_NOTES, Engine, match_to_slots
from fbb.espn import LeagueData, waiver_ids
from fbb.report import SECTIONS, build_report

# ---------------------------------------------------------------- waivers


def test_waiver_ids_reads_raw_entries():
    entries = [{"id": 1, "status": "WAIVERS"}, {"player": {"id": 2}}, {"id": 3, "status": "FREEAGENT"}, {"status": "WAIVERS"}]
    assert waiver_ids(entries) == {1, 2}
    assert waiver_ids(None) == set()


def _league_with_waivers(waiver_response):
    calls = []

    def league_get(params=None, headers=None, extend=""):
        calls.append((params, headers))
        if isinstance(waiver_response, Exception):
            raise waiver_response
        return waiver_response

    raw = [SimpleNamespace(playerId=10), SimpleNamespace(playerId=11)]
    data = LeagueData.__new__(LeagueData)
    data.cfg = SimpleNamespace(free_agent_pool=75)
    data._fa_cache = None
    data.league = SimpleNamespace(free_agents=lambda size, position: raw, current_week=7,
                                  espn_request=SimpleNamespace(league_get=league_get))
    data.to_player = lambda p, on_waivers=False: SimpleNamespace(id=p.playerId, on_waivers=on_waivers)
    return data, calls


def test_free_agents_on_waivers_are_flagged():
    data, calls = _league_with_waivers({"players": [{"id": 11, "status": "WAIVERS"}]})
    assert {p.id: p.on_waivers for p in data.free_agents()} == {10: False, 11: True}
    assert '"WAIVERS"' in calls[0][1]["x-fantasy-filter"]


def test_waiver_lookup_failure_leaves_everyone_unflagged():
    data, _ = _league_with_waivers(RuntimeError("boom"))
    assert [p.on_waivers for p in data.free_agents()] == [False, False]


def test_waiver_players_are_labelled_in_notes_and_api():
    data = streaming_league()
    data._fas[1].on_waivers = True  # SF Later
    engine = Engine(data)
    row = next(r for r in engine.free_agent_board if r["player"].name == "SF Later")
    assert any("on waivers" in n for n in row["result"].notes)
    client = TestClient(make_app(LeagueService(data.cfg, factory=lambda cfg: engine)))
    rows = {r["name"]: r for r in client.get("/api/free-agents").json()["rows"]}
    assert rows["SF Later"]["on_waivers"] and not rows["SF Today"]["on_waivers"]
    assert any(m["on_waivers"] for m in client.get("/api/moves/plan").json()["moves"])


# ---------------------------------------------------------------- pickup scoring


def test_planned_moves_clear_the_raised_bar():
    assert HELPS_NOW_CATS >= 0.1
    engine = Engine(streaming_league(full_roster=True))
    assert engine.move_plan.moves
    assert all(m.gain > HELPS_NOW_CATS for m in engine.move_plan.moves)


def test_drop_scoring_counts_long_term_value():
    engine = Engine(streaming_league(full_roster=True))
    data, roster, fas = engine.data, engine.data.my_team.roster, engine.data.free_agents()

    def plan(hold):
        return plan_moves(data, engine.projection, roster, fas, engine.matchup_now[1], engine.valuer, engine.start_rank,
                          data.roster_size, engine.move_days, hold=hold, min_gain=HELPS_NOW_CATS)

    cheap = {p.id: 0.0 for p in [*roster, *fas]}
    assert plan(cheap).moves  # a clear matchup gain with nothing long-term at stake is made
    # The same matchup gains cost a long-term core: dropping anyone loses more than the week adds.
    dear = {**cheap, **{p.id: 5.0 for p in roster}}
    assert plan(dear).moves == []


def test_move_notes_are_few_and_not_repeated():
    engine = Engine(streaming_league(full_roster=True))
    engine.data.my_team.roster[0].injury_status = "OUT"
    engine.data.my_team.roster[0].minutes_trend = -6.0
    for m in engine.move_plan.moves:
        assert len(m.result.notes) == len(set(m.result.notes)) <= MAX_MOVE_NOTES + 1
        assert not any("already counted" in n or "open roster spot" in n for n in m.result.notes)
    for r in engine.free_agent_board:
        assert len(r["result"].notes) <= MAX_MOVE_NOTES + 2


# ---------------------------------------------------------------- same-day simulation


def test_simulator_and_board_count_a_move_from_the_same_day():
    engine = Engine(streaming_league())
    later = next(r for r in engine.free_agent_board if r["player"].name == "SF Later")
    assert later["add_sp"] == 8  # tomorrow, not today
    drop = later["drop"]
    simulated = engine.simulate([later["player"]], [drop] if drop else [])
    assert simulated.on_date == engine.data.sp_date(8)
    assert simulated.expected_wins_after == later["result"].expected_wins_after
    assert simulated.projected_delta == later["result"].projected_delta


def test_simulate_endpoint_reports_the_day():
    data = streaming_league()
    client = TestClient(make_app(LeagueService(data.cfg, factory=lambda cfg: Engine(data))))
    res = client.post("/api/simulate", json={"add": ["SF Later"], "drop": ["Player 500"]})
    assert res.status_code == 200, res.text
    assert res.json()["on_date"] == "2026-10-27"


# ---------------------------------------------------------------- lineup swaps by position


def _lineup_league():
    """Idle starters sit at C then PG; the bench has a PG-only then a C-only player who both play today."""
    data = FakeData()
    roster = data.teams[1].roster
    for p in roster:
        p.game_days, p.lineup_slot, p.injury_status = set(), "BE", "ACTIVE"
    idle_c, idle_pg, bench_pg, bench_c = roster[:4]
    for p, slot, elig in ((idle_c, "C", ["C"]), (idle_pg, "PG", ["PG"]), (bench_pg, "BE", ["PG"]), (bench_c, "BE", ["C"])):
        p.lineup_slot, p.eligible_slots = slot, [*elig, "BE", "IR"]
    bench_pg.game_days = bench_c.game_days = {data.today_sp}
    return data, idle_c, idle_pg, bench_pg, bench_c


def test_lineup_swaps_match_by_position_not_list_order():
    data, idle_c, idle_pg, bench_pg, bench_c = _lineup_league()
    swaps = {w["start"]: w for w in Engine(data).lineup_check()["swaps"]}
    assert swaps[bench_pg.name]["replaces"] == idle_pg.name and swaps[bench_pg.name]["slot"] == "PG"
    assert swaps[bench_c.name]["replaces"] == idle_c.name and swaps[bench_c.name]["slot"] == "C"
    assert swaps[bench_c.name]["why"] == "no game"


def test_lineup_swap_without_a_fitting_starter_takes_an_open_slot():
    data, idle_c, idle_pg, bench_pg, bench_c = _lineup_league()
    idle_pg.lineup_slot = "SG"  # nobody left who the PG-only player can replace
    swaps = {w["start"]: w for w in Engine(data).lineup_check()["swaps"]}
    assert swaps[bench_pg.name]["replaces"] is None and swaps[bench_c.name]["replaces"] == idle_c.name


def test_match_to_slots_finds_a_full_matching():
    a, b = make_player(1, random.Random(1)), make_player(2, random.Random(2))
    a.eligible_slots, b.eligible_slots = ["PG", "UT"], ["PG"]
    t_pg, t_ut = SimpleNamespace(id=10, lineup_slot="PG"), SimpleNamespace(id=11, lineup_slot="UT")
    # a is tried first and could take either; b only fits PG, so a must end up on UT.
    got = match_to_slots([a, b], [t_pg, t_ut])
    assert got[a.id] is t_ut and got[b.id] is t_pg


# ---------------------------------------------------------------- trade vs roster spots


@pytest.mark.parametrize(("spots", "expected"), [(13, 1), (14, 0), (15, 0)])
def test_trade_overflow_is_measured_against_roster_spots(spots, expected):
    data = FakeData()
    data.roster_size = spots
    for p in data.my_team.roster:
        p.lineup_slot = "BE" if p.lineup_slot == "IR" else p.lineup_slot
    engine = Engine(data)
    give = data.my_team.roster[:1]
    get = data.teams[2].roster[:2]
    result = engine.evaluate_trade(give, get)
    assert result["roster_overflow"] == expected
    client = TestClient(make_app(LeagueService(data.cfg, factory=lambda cfg: Engine(data))))
    res = client.post("/api/trades/evaluate", json={"partner_id": 2, "give": [give[0].name], "get": [p.name for p in get]})
    assert res.json()["roster_overflow"] == expected


def test_trade_ignores_ir_players_and_counts_the_ones_kept():
    data = FakeData()
    data.roster_size = 13
    roster = data.my_team.roster
    roster[0].lineup_slot = "IR"  # 12 active players
    engine = Engine(data)
    assert engine.evaluate_trade(roster[1:2], data.teams[2].roster[:2])["roster_overflow"] == 0  # 12 - 1 + 2 = 13
    assert engine.evaluate_trade(roster[1:2], data.teams[2].roster[:3])["roster_overflow"] == 1
    assert engine.evaluate_trade(roster[:1], data.teams[2].roster[:2])["roster_overflow"] == 1  # giving up IR frees no spot


# ---------------------------------------------------------------- Today panel


def test_today_summary_and_matchup_endpoint():
    data = streaming_league()
    engine = Engine(data)
    today = engine.today_summary()
    assert today["date"] == "2026-10-26" and not today["games_started"]
    assert today["open_slots"] == ["SF"]
    roles = {p["name"]: p["role"] for p in today["players"]}
    assert set(roles.values()) <= {"starts", "bench", "out"} and "starts" in roles.values()
    assert today["opp_starts"] is not None

    client = TestClient(make_app(LeagueService(data.cfg, factory=lambda cfg: engine)))
    body = client.get("/api/matchup").json()
    assert body["today"]["open_slots"] == ["SF"] and body["today"]["players"][0]["role"] in ("starts", "bench", "out")
    assert "swaps" in body["lineup"]


# ---------------------------------------------------------------- league notes


@pytest.fixture
def notes_file(tmp_path, monkeypatch):
    path = tmp_path / "notes.md"
    monkeypatch.setattr(notes, "NOTES_PATH", path)
    return path


def test_notes_round_trip_and_limit(notes_file):
    assert notes.load_notes() == ""
    assert notes.save_notes("  Never drop my rookies.  ") == "Never drop my rookies."
    assert notes.load_notes() == "Never drop my rookies."
    with pytest.raises(ValueError, match="limited"):
        notes.save_notes("x" * (notes.MAX_NOTES_CHARS + 1))
    assert notes.load_notes() == "Never drop my rookies."  # a rejected save changes nothing
    assert notes.save_notes("   ") == "" and not notes_file.exists()


def test_notes_api(notes_file):
    client = TestClient(make_app(LeagueService(FakeData().cfg, factory=lambda cfg: Engine(FakeData()))))
    assert client.get("/api/notes").json() == {"text": ""}
    assert client.put("/api/notes", json={"text": "Punt TO."}).json() == {"text": "Punt TO."}
    assert client.get("/api/notes").json() == {"text": "Punt TO."}
    assert client.put("/api/notes", json={"text": "x" * 5000}).status_code == 422


def test_agent_reads_current_league_notes(notes_file):
    agent = FantasyAgent(Engine(FakeData()), query_fn=None)
    assert "League notes" not in agent.system
    notes.save_notes("Trade nobody from my bench.")
    assert "League notes from the manager" in agent.system and "Trade nobody from my bench." in agent.system


# ---------------------------------------------------------------- AI instructions


def test_prompts_define_numbers_and_say_how_to_answer():
    for term in ("value_next_2_weeks", "matchup gain", "win probability", "leverage weight", "z-scores"):
        assert term in SYSTEM_PROMPT
    assert "How to answer" in SYSTEM_PROMPT
    assert SYSTEM_PROMPT.count("simulate") == 1  # said once, not again in the tool and report prompts
    assert "simulate" not in AI_REPORT_PROMPT.replace("simulate_moves", "")
    assert "{today}" not in SYSTEM_PROMPT


def test_game_plan_loads_only_part_of_the_report():
    assert '"actions", "matchup" and "plan"' in AI_REPORT_PROMPT
    engine = Engine(streaming_league())
    part = build_report(engine, ["matchup"])
    assert "## Matchup vs" in part and "## Your roster" not in part and "## Standings" not in part
    assert len(part) < len(build_report(engine)) / 2
    with pytest.raises(ValueError, match="Unknown report section"):
        build_report(engine, ["nope"])

    ag = FantasyAgent(engine, query_fn=None)
    text, is_error = ag._run_tool("full_report", {"sections": ["plan"]})
    assert not is_error and "Add/drop plan by day" in text and "Your roster" not in text
    assert ag._run_tool("full_report", {"sections": ["nope"]})[1]
    tool = next(t for t in ag.tools if t["name"] == "full_report")
    assert set(tool["input_schema"]["properties"]["sections"]["items"]["enum"]) == set(SECTIONS)


def _has_emoji(text: str) -> bool:
    return any(0x2190 <= ord(c) <= 0x2BFF and c not in "→←↑↓−" or ord(c) >= 0x1F000 or c == "️" for c in text)


def test_report_has_no_emoji_and_prompt_forbids_them():
    report = build_report(Engine(streaming_league()))
    assert not _has_emoji(report)
    assert any(label in report for label in ("Lean W", "Lean L", "Toss-up"))
    assert "Never use emoji" in SYSTEM_PROMPT

def test_every_question_carries_todays_date_even_in_an_old_chat(monkeypatch):
    prompts = []

    async def fake_query(prompt, options):
        from claude_agent_sdk import ResultMessage

        prompts.append(prompt)
        yield ResultMessage(subtype="success", duration_ms=1, duration_api_ms=1, is_error=False, num_turns=1,
                            session_id="s", result="ok")

    agent = FantasyAgent(Engine(FakeData()), query_fn=fake_query)
    monkeypatch.setattr(agent_mod, "_today", lambda: dt.date(2026, 11, 2))
    agent.ask("first")
    monkeypatch.setattr(agent_mod, "_today", lambda: dt.date(2026, 11, 9))  # days later, same live chat
    agent.ask("second")
    assert "Monday, November 2, 2026" in prompts[0] and prompts[0].endswith("first")
    assert "Monday, November 9, 2026" in prompts[1] and prompts[1].endswith("second")

    restored = FantasyAgent(Engine(FakeData()), query_fn=fake_query)
    restored.import_messages(agent.export_messages())  # a chat saved before the restart
    restored.ask("third")
    assert "Monday, November 9, 2026" in prompts[2] and "first" in prompts[2] and prompts[2].endswith("third")


# ---------------------------------------------------------------- plan as a checklist


def test_report_plan_is_a_numbered_checklist():
    text = build_report(Engine(streaming_league()), ["plan"])
    steps = [line for line in text.splitlines() if line[:1].isdigit()]
    assert steps[0].startswith("1. [ ] **Today**: add **SF Today**")
    assert steps[1].startswith("2. [ ] **Tomorrow**: add **SF Later**")
    assert "Do them in order" in text

