# fbb: project notes for Claude Code

Python 3.11, venv at `.venv` (`.\.venv\Scripts\python`). Run `ruff check .` and `python -m pytest` after changes.
Web client in `web/` (Node 20+): run `npm run typecheck && npm run lint && npm test` there after UI changes.

## Layout
- `fbb/espn.py`: the only module that touches `espn_api`. Converts to `PlayerInfo`/`TeamInfo` dataclasses.
- `fbb/projection.py`: pure per-game projection from ESPN's stat windows (default `model` window): long-term and next-2-weeks lines.
- `fbb/analysis.py`: pure math (z-score valuation, daily lineup matching, matchup projection, move simulation). No I/O.
- `fbb/engine.py`: combines data + analysis (FA board, drop candidates, lineup check, trade eval, JSON summaries).
- `fbb/report.py`: deterministic markdown report, in sections (`SECTIONS`) so the agent can load only what it needs. `fbb/agent.py`: Claude tool loop over Engine methods.
- `fbb/notes.py`: league notes (free text in `.fbb/notes.md`); the agent reads them on every question.
- `fbb/desktop.py`: desktop shortcut target (`pythonw -m fbb desktop`): pywebview window over the API, single instance, rebuilds `web/dist` when stale. Logs to `.fbb/logs/`.
- `fbb/api/`: FastAPI. Routes stay thin; Engine -> JSON mapping lives in `presenters.py`, the contract in `schemas.py`.
- `web/`: React + TS (Mantine, TanStack Query). `src/api/types.ts` mirrors `schemas.py`: change both together.
  Five destinations in a slim icon rail (Home = chat + matchup snapshot, Roster, Pickups, Trades, League); no top bar.
  `python -m fbb build` rebuilds `web/dist` when sources are newer (what `Fantasy HQ.bat` runs).
- `tests/fakes.py`: `FakeData` duck-types LeagueData; extend it when Engine needs new data. `tests/test_api.py` covers HTTP.

## Conventions
- Keep ESPN read-only. Don't add write/transaction calls.
- New agent capabilities = a function in `FantasyAgent._build_tools` + a schema entry.
- New UI data = Engine method -> presenter + schema -> route -> `types.ts` + query hook -> feature page.
- Secrets live in `.env` (gitignored). Never print or log ESPN_S2/SWID/API keys.
- Runtime data (saved chats) lives in `.fbb/` (gitignored).

## My league
- Scoring: H2H points, as of the 2026-10-27 report. `fbb` reads the real format from ESPN, so check `python -m fbb check` if it changes.
  Points leagues have one scoring category (FPTS), so punts don't apply and `PUNT_CATEGORIES` stays empty.
- Strategy / punts: win on projected FPTS margin. Fill every starting slot every day (an empty slot is production lost for good once
  games tip), stream within the weekly add limit, and say whether a move is for this week or rest of season.
- Preferences: read-only. Name the exact add, drop, day and slot, and I make the move in the ESPN app. Short answers.
  Personal rules and habits live in the league notes (Settings in the web app, stored in `.fbb/notes.md`), which the assistant reads
  with every question.
