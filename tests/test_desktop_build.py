"""`python -m fbb build` rebuilds only when the web sources are newer than dist/index.html."""
import os

from fbb import __main__ as cli
from fbb import desktop


def test_build_skips_when_up_to_date_and_rebuilds_when_stale(tmp_path, monkeypatch, capsys):
    web = tmp_path / "web"
    (web / "src").mkdir(parents=True)
    (web / "dist").mkdir()
    src = web / "src" / "main.tsx"
    src.write_text("x")
    dist = web / "dist" / "index.html"
    dist.write_text("x")
    os.utime(src, (1000, 1000))
    os.utime(dist, (2000, 2000))
    built = []
    monkeypatch.setattr(desktop, "WEB_DIR", web)
    monkeypatch.setattr(desktop, "build_web_client", lambda w, on_status=None: built.append(w))

    cli.main(["build"])
    assert built == [] and "up to date" in capsys.readouterr().out

    os.utime(src, (3000, 3000))
    cli.main(["build"])
    assert built == [web]
