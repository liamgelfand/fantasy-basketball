"""Response and request models: the HTTP contract the web client is built against."""
from __future__ import annotations

import datetime as dt
from typing import Literal

from pydantic import BaseModel, Field

from ..notes import MAX_NOTES_CHARS


class AuthStatus(BaseModel):
    required: bool
    authenticated: bool


class LoginRequest(BaseModel):
    password: str = Field(max_length=1000)


class TeamRef(BaseModel):
    id: int
    name: str
    abbrev: str
    record: str
    standing: int


class CategoryInfo(BaseModel):
    stat: str
    reverse: bool


class LeagueMeta(BaseModel):
    name: str
    scoring_type: str
    is_points: bool
    categories: list[CategoryInfo]
    lineup_slots: list[str]
    roster_size: int
    my_team: TeamRef
    teams: list[TeamRef]
    stat_window: str
    stat_windows: list[str]
    punt_categories: list[str]
    loaded_at: dt.datetime
    chat_enabled: bool
    model: str


# ---------------------------------------------------------------- matchup

class CategoryOutlookOut(BaseModel):
    stat: str
    win_prob: float
    mine_now: float
    theirs_now: float
    mine_final: float
    theirs_final: float


class StartsDay(BaseModel):
    date: dt.date
    mine_starts: int
    mine_open_slots: int
    mine_benched: list[str]
    opp_starts: int
    opp_open_slots: int
    opp_benched: list[str]


CellState = Literal["starts", "bench", "out"]


class ScheduleRow(BaseModel):
    player_id: int
    player: str
    status: str
    cells: list[CellState | None] = Field(description="One entry per day in ScheduleGrid.days; null = no game")


class ScheduleGrid(BaseModel):
    days: list[dt.date]
    rows: list[ScheduleRow]


class LineupSwap(BaseModel):
    start: str = Field(description="Bench player who belongs in today's lineup")
    replaces: str | None = Field(description="Idle starter whose slot he can fill; null: he takes an empty slot")
    slot: str | None = Field(description="That starter's lineup slot")
    why: str | None = Field(description="Why the replaced starter isn't playing (no game, injury status)")


class LineupAdvice(BaseModel):
    date: dt.date
    games_started: bool
    swaps: list[LineupSwap]
    ir_candidates: list[str]


class TodayPlayer(BaseModel):
    id: int
    name: str
    status: str
    slot: str | None
    role: Literal["starts", "bench", "out"] = Field(description="starts: fills a slot; bench: has a game but no slot; out: can't play")


class Today(BaseModel):
    date: dt.date
    games_started: bool
    players: list[TodayPlayer] = Field(description="My players with a game today, best first")
    open_slots: list[str] = Field(description="Starting slots nobody on my roster can fill today")
    opp_starts: int | None
    opp_open_slots: int | None


class Matchup(BaseModel):
    opponent: TeamRef | None
    start_date: dt.date | None
    end_date: dt.date | None
    days_left: int
    categories_total: int
    expected_wins: float
    win_prob: float
    my_starts_left: float
    opp_starts_left: float
    points_margin_sd: float | None = None
    categories: list[CategoryOutlookOut]
    days: list[StartsDay]
    schedule: ScheduleGrid
    lineup: LineupAdvice
    today: Today


# ---------------------------------------------------------------- players

class PlayerRow(BaseModel):
    id: int
    name: str
    pro_team: str
    positions: list[str]
    lineup_slot: str | None
    status: str
    value: float = Field(description="Long-term per-game value: z-score total vs every rostered player")
    short_value: float = Field(description="Next-two-weeks value: current role and form, schedule and injuries")
    ros_value: float = Field(description="Rest-of-season value: long-term value scaled by expected games left")
    games_left: int
    ros_games: int
    gp: float
    minutes: float
    fpts: float
    stat_window: str
    stats: dict[str, float]


class WeakSpot(BaseModel):
    name: str
    value: float = Field(description="Rest-of-season value")
    reasons: list[str] = Field(description="Injury timeline or role notes that make the player a drop candidate")


class Roster(BaseModel):
    team: TeamRef
    stats: list[str]
    players: list[PlayerRow]
    weakest: list[WeakSpot]


class FreeAgentRow(PlayerRow):
    matchup_gain: float
    win_prob_after: float
    best_drop: str | None
    add_date: dt.date | None = Field(description="Day the move is simulated on: the player's next game this matchup")
    low_sample: bool
    on_waivers: bool = Field(description="On waivers: adding is a claim that processes later, not instant")
    outlook: Literal["streamer", "stash", "both"] | None = Field(
        description="streamer: helps this matchup only; stash: long-term value, little now; both")
    notes: list[str] = Field(description="Why: horizon, role/minutes trend, injury timeline, schedule")


class FreeAgentBoard(BaseModel):
    gain_label: str
    rows: list[FreeAgentRow]


class NewsItem(BaseModel):
    published: str
    headline: str
    story: str


class PlayerDetail(PlayerRow):
    owner: str | None = Field(description="Fantasy team that rosters the player; null for free agents")
    is_mine: bool
    expected_return: dt.date | None
    windows: dict[str, dict[str, float]] = Field(description="Per-game stats by window (season, last_30, ...)")
    projection_note: str = Field(description="What drove the projection (sample size, role change, ...)")
    projection_weights: dict[str, float] = Field(description="Share of each window in the model projection")
    upcoming_games: list[dt.date]
    news: list[NewsItem]
    news_error: str | None = None


class TeamRoster(BaseModel):
    team: TeamRef
    players: list[str]


# ---------------------------------------------------------------- moves

class SimulationRequest(BaseModel):
    add: list[str] = Field(default_factory=list)
    drop: list[str] = Field(default_factory=list)


class MoveResultOut(BaseModel):
    add: list[str]
    drop: list[str]
    expected_wins_before: float
    expected_wins_after: float
    win_prob_before: float
    win_prob_after: float
    matchup_gain: float
    games_delta: float
    season_value_delta: float
    category_deltas: dict[str, float]
    projected_delta: dict[str, float]
    notes: list[str]
    on_date: dt.date | None = Field(description="Day the move is counted from; earlier days keep the dropped player")


class PlannedMoveOut(BaseModel):
    date: dt.date | None
    is_today: bool
    add_id: int
    add: str
    add_positions: list[str]
    on_waivers: bool
    drop: str | None = Field(description="null: the add goes into an open roster spot")
    fills: list[str] = Field(description="Starting slots that would otherwise sit empty that day")
    matchup_gain: float = Field(description="On top of the earlier moves in the plan")
    win_prob_after: float
    notes: list[str]


class MovePlanOut(BaseModel):
    gain_label: str
    moves: list[PlannedMoveOut]
    total_gain: float
    win_prob_before: float
    win_prob_after: float
    weekly_add_limit: int | None = Field(description="League add limit per matchup; null when there is none")
    adds_used_this_week: int | None = Field(description="My adds this matchup from ESPN's counter (feed fallback); null when not read")
    adds_left: int | None = Field(description="weekly_add_limit - adds_used_this_week; null when either is unknown")
    capped: bool
    notes: list[str]


class TradeRequest(BaseModel):
    partner_id: int
    give: list[str] = Field(min_length=1)
    get: list[str] = Field(min_length=1)


class TradeResult(BaseModel):
    value_change: float
    ros_value_change: float = Field(description="Change in rest-of-season value (injuries and schedule priced in)")
    ros_games_change: int
    matchup_change: float | None = Field(description="Expected categories (or FPTS in points leagues) this matchup")
    per_game_change: dict[str, float]
    z_change: dict[str, float]
    roster_overflow: int


# ---------------------------------------------------------------- league

class Standing(TeamRef):
    points_for: float
    is_me: bool


class Activity(BaseModel):
    date: str
    team: str
    action: str
    player: str


class Report(BaseModel):
    markdown: str


class LeagueNotes(BaseModel):
    text: str = Field(max_length=MAX_NOTES_CHARS)


# ---------------------------------------------------------------- assistant

class ChatSession(BaseModel):
    id: str


class ChatMessage(BaseModel):
    text: str = Field(min_length=1, max_length=4000)
