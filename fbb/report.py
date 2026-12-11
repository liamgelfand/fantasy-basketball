"""Deterministic markdown report: matchup, lineup, roster, pickups, league context."""
from __future__ import annotations

import datetime as dt
from collections.abc import Callable, Iterable

from .analysis import stat
from .engine import Engine


def _pct(x: float) -> str:
    return ">99%" if x > 0.995 else "<1%" if x < 0.005 else f"{100 * x:.0f}%"


def _fmt(cat: str, v: float) -> str:
    return f"{v:.3f}" if "%" in cat or cat == "A/TO" else f"{v:.1f}" if abs(v) < 100 else f"{v:.0f}"


def _table(headers: list[str], rows: list[list]) -> str:
    out = ["| " + " | ".join(headers) + " |", "|" + "---|" * len(headers)]
    out += ["| " + " | ".join(str(c) for c in r) + " |" for r in rows]
    return "\n".join(out)


def _actions(engine: Engine) -> list[str]:
    actions = _action_items(engine)
    return ["## Do this now",
            "\n".join(f"{i}. [ ] {a}" for i, a in enumerate(actions, 1)) if actions else "Nothing urgent. Your lineup and roster look set.",
            ""]


def _matchup(engine: Engine) -> list[str]:
    d, proj = engine.data, engine.projection
    if not proj.opponent:
        return ["## Matchup\nNo active matchup found (bye week or off-season).\n"]
    lines: list[str] = []
    add = lines.append
    opp = proj.opponent
    days = [d.sp_date(s) for s in proj.elapsed + proj.remaining]
    span = f"{days[0]:%b %d} to {days[-1]:%b %d}" if days else "?"
    add(f"## Matchup vs {opp.name} ({opp.record}) · {span}")
    add(f"**Projected categories won:** {proj.expected_wins:.1f} / {len(proj.categories)} · "
        f"**Win probability:** {_pct(proj.win_matchup_prob)} · "
        f"**Starts left:** you {proj.mine.remaining_games:.0f}, them {proj.theirs.remaining_games:.0f}")
    add("")
    rows = []
    for c in proj.categories:
        lean = "Lean W" if c.win_prob >= 0.7 else "Lean L" if c.win_prob <= 0.3 else "Toss-up"
        rows.append([c.stat, _fmt(c.stat, c.mine_now), _fmt(c.stat, c.theirs_now),
                     _fmt(c.stat, c.mine_final), _fmt(c.stat, c.theirs_final), f"{lean} {_pct(c.win_prob)}"])
    add(_table(["Cat", "You now", "Opp now", "You proj", "Opp proj", "Win %"], rows))
    add("")
    swing = [c.stat for c in proj.categories if 0.3 < c.win_prob < 0.7]
    if swing:
        add(f"**Swing categories:** {', '.join(swing)}. Moves should target these.")
        add("")

    add("### Remaining days")
    theirs = {x.sp: x for x in proj.theirs.days}
    rows = []
    for day in proj.mine.days:
        o = theirs.get(day.sp)
        rows.append([f"{day.date:%a %m/%d}", day.playing, len(day.started), day.open_slots,
                     ", ".join(day.benched) or "-", len(o.started) if o else "-"])
    add(_table(["Day", "Your games", "Your starts", "Open slots", "Benched (no slot)", "Opp starts"], rows))
    add("")
    return lines


def _roster(engine: Engine) -> list[str]:
    lines = ["## Your roster"]
    stats = engine.display_stats()
    rows = []
    for p in sorted(engine.data.my_team.roster, key=engine.value, reverse=True):
        trend = ""
        l15, season = p.windows.get("last_15"), p.windows.get("season")
        if l15 and season:
            delta = engine.valuer.total(_with(p, l15)) - engine.valuer.total(_with(p, season))
            trend = "(Hot)" if delta > 1.5 else "(Cold)" if delta < -1.5 else ""
        status = "" if p.injury_status in ("ACTIVE", "", None) else p.injury_status
        rows.append([p.lineup_slot, f"{p.name} {trend}".strip(), p.pro_team, status, engine.games_left(p),
                     f"{engine.value(p):+.1f}", f"{engine.ros_value(p):+.1f}"] + [_fmt(s, stat(p, s)) for s in stats])
    lines.append(_table(["Slot", "Player", "Tm", "Status", "G left", "Value", "ROS"] + stats, rows))
    lines.append("\n_Value = sum of per-game z-scores vs all rostered players (punted cats excluded). ROS = rest-of-season "
                 "value: Value scaled by expected games left (schedule, injury timeline), pulled toward replacement level "
                 "for missed games. Hot/Cold = last 15 days well above/below season._\n")
    return lines


def _plan(engine: Engine) -> list[str]:
    if not engine.projection.opponent:
        return []
    d = engine.data
    gain_label = "proj. fantasy points" if d.is_points else "expected categories"
    plan = engine.move_plan
    lines = ["## Add/drop plan by day"]
    if plan.moves:
        for i, m in enumerate(plan.moves, 1):
            drop = f"drop **{m.drop.name}**" if m.drop else "no drop needed"
            fills = f", fills the empty {'/'.join(m.fills)} slot" if m.fills else ""
            gain = f"+{m.gain:.1f}" if d.is_points else f"+{m.gain:.2f}"
            horizon = _outlook(engine.outlook(m.gain, engine.ros_delta([m.add], [m.drop] if m.drop else [])))
            lines.append(f"{i}. [ ] **{_when(engine, m)}**: add **{m.add.name}** ({'/'.join(_pos(m.add))}), {drop}{fills}: "
                         f"{gain} {gain_label}, win probability → {_pct(m.result.win_prob_after)} ({horizon})")
    else:
        lines.append("No add/drop improves this matchup enough to recommend.")
    lines.append("\n_Do them in order: each move is searched on the roster left by the moves before it._")
    lines.append("".join(f"\n_{n}_" for n in plan.notes))
    lines.append("")
    return lines


def _pickups(engine: Engine) -> list[str]:
    d = engine.data
    gain_label = "Proj FPTS +" if d.is_points else "Exp cats +"
    lines = ["## Best pickups for this matchup"]
    rows = []
    for r in engine.top_streamers(8):
        res = r["result"]
        gain = engine.matchup_gain(res)
        if not engine.helps_now(gain):
            continue
        p = r["player"]
        rows.append([p.name, p.pro_team, "/".join(_pos(p)), p.injury_status if p.injury_status != "ACTIVE" else "",
                     r["games_left"], f"+{gain:.1f}" if d.is_points else f"+{gain:.2f}", _pct(res.win_prob_after),
                     r["drop"].name if r["drop"] else "(open spot)", f"{r['ros_value']:+.1f}", _outlook(r["outlook"])])
    lines.append(_table(["Player", "Tm", "Pos", "Status", "G left", gain_label, "Win % after", "Drop", "ROS value", "Horizon"],
                        rows)
                 if rows else "No free agent improves this matchup.")
    lines.append("")
    return lines


def _long_term(engine: Engine) -> list[str]:
    lines = ["## Best long-term adds"]
    rows = []
    for r in engine.top_season_adds(8):
        p = r["player"]
        rows.append([p.name, p.pro_team, "/".join(_pos(p)), p.injury_status if p.injury_status != "ACTIVE" else "",
                     f"{r['value']:+.1f}", f"{r['ros_value']:+.1f}", f"{r['value_over_worst']:+.1f}",
                     engine.ros_games(p), p.projection_note])
    lines.append(_table(["Player", "Tm", "Pos", "Status", "Value", "ROS value", "vs your worst", "ROS games", "Projection"], rows))
    lines.append("")
    worst = engine.drop_candidates[:3]
    if worst:
        lines.append("**Weakest roster spots:** " + ", ".join(f"{p.name} ({engine.ros_value(p):+.1f} ROS)" for p in worst))
        flags = [f for p in engine.drop_pool for f in engine.drop_flags(p)]
        if flags:
            lines.append("\n" + "\n".join(f"- {f}" for f in flags))
        lines.append("")
    return lines


def _standings(engine: Engine) -> list[str]:
    d = engine.data
    me = d.my_team
    rows = [[t.standing, t.name + (" (you)" if t.id == me.id else ""), t.record] for t in d.standings()]
    lines = ["## Standings", _table(["#", "Team", "Record"], rows), ""]
    limit, used, _ = engine.weekly_adds
    if limit:
        week = f"{used} used this week" if used is not None else "this week's count unavailable"
        lines.append(f"_Acquisitions: limit {limit} per matchup ({week}); you have made {me.acquisitions} this season._\n")
    return lines


def _activity(engine: Engine) -> list[str]:
    try:
        activity = engine.data.recent_activity(12)
    except Exception as e:  # activity needs auth in private leagues; don't sink the whole report
        return [f"_Recent activity unavailable: {e}_\n"]
    if not activity:
        return []
    return ["## Recent league activity",
            _table(["When", "Team", "Action", "Player"], [[a["date"], a["team"], a["action"], a["player"]] for a in activity]),
            ""]


# Report sections in order; the agent can ask for just the ones it needs (full_report's `sections`).
SECTIONS: dict[str, Callable[[Engine], list[str]]] = {
    "actions": _actions,
    "matchup": _matchup,
    "roster": _roster,
    "plan": _plan,
    "pickups": _pickups,
    "long_term": _long_term,
    "standings": _standings,
    "activity": _activity,
}


def build_report(engine: Engine, sections: Iterable[str] | None = None) -> str:
    """The markdown report: every section, or just the named `sections` (see SECTIONS), always in report order."""
    wanted = list(SECTIONS) if sections is None else list(sections)
    unknown = [s for s in wanted if s not in SECTIONS]
    if unknown:
        raise ValueError(f"Unknown report section(s) {unknown}; choose from {list(SECTIONS)}")
    d = engine.data
    me = d.my_team
    lines = [f"# {me.name}: Fantasy Report ({dt.date.today():%a %b %d, %Y})",
             f"**League:** {d.name} · {d.scoring_type.replace('_', ' ').title()} · "
             f"**Record:** {me.record} (#{me.standing}) · **Stat window:** {engine.cfg.stat_window}"
             + (f" · **Punting:** {', '.join(sorted(engine.cfg.punt_categories))}" if engine.cfg.punt_categories else ""),
             ""]
    for name, build in SECTIONS.items():
        if name in wanted:
            lines += build(engine)
    return "\n".join(lines)


def _with(p, window_stats):
    from .espn import PlayerInfo
    return PlayerInfo(**{**p.__dict__, "per_game": window_stats})


def _when(engine: Engine, m) -> str:
    if m.sp == engine.data.today_sp:
        return "Today"
    if m.sp == engine.data.today_sp + 1:
        return "Tomorrow"
    return f"{m.date:%a %m/%d}" if m.date else "Later"


def _outlook(tag: str | None) -> str:
    return {"streamer": "Streamer (this week)", "stash": "Stash (long term)", "both": "Now + later"}.get(tag or "", "-")


def _pos(p) -> list[str]:
    return [s for s in p.eligible_slots if s in ("PG", "SG", "SF", "PF", "C")]


def _action_items(engine: Engine) -> list[str]:
    items = []
    lc = engine.lineup_check()
    if not lc["games_started"]:
        for w in lc["swaps"]:
            items.append(f"Today's lineup: start **{w['start']}**"
                         + (f" in place of {w['replaces']} ({w['slot']})." if w["replaces"] else " in an open starting slot."))
    items += [f"Move **{n}** to IR to free a roster spot (if your IR slot is open)." for n in lc["ir_candidates"]]

    is_points = engine.data.is_points
    planned = [m for m in engine.move_plan.moves if m.gain >= (5.0 if is_points else 0.1)]
    for m in planned:
        drop = f"drop **{m.drop.name}**" if m.drop else "use your open roster spot"
        fills = f" (fills the empty {'/'.join(m.fills)} slot)" if m.fills else ""
        items.append(f"{_when(engine, m)}: add **{m.add.name}**{fills}, {drop}: "
                     + (f"+{m.gain:.0f} projected fantasy points" if is_points else f"+{m.gain:.2f} expected categories")
                     + f", win probability → {_pct(m.result.win_prob_after)}.")
    season = engine.top_season_adds(1)
    if season and season[0]["value_over_worst"] >= 1.5 and all(season[0]["player"].id != m.add.id for m in planned):
        r = season[0]
        items.append(f"Long-term upgrade: **{r['player'].name}** is worth {r['value_over_worst']:+.1f} rest-of-season value over "
                     f"**{engine.drop_candidates[0].name}**.")
    return items
