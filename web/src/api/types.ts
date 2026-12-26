// Mirrors fbb/api/schemas.py. Keep the two in sync when the API contract changes.

export interface AuthStatus {
  required: boolean
  authenticated: boolean
}

export interface LoginRequest {
  password: string
}

export interface TeamRef {
  id: number
  name: string
  abbrev: string
  record: string
  standing: number
}

export interface CategoryInfo {
  stat: string
  reverse: boolean
}

export interface LeagueMeta {
  name: string
  scoring_type: string
  is_points: boolean
  categories: CategoryInfo[]
  lineup_slots: string[]
  roster_size: number
  my_team: TeamRef
  teams: TeamRef[]
  stat_window: string
  stat_windows: string[]
  punt_categories: string[]
  loaded_at: string
  chat_enabled: boolean
  model: string
}

export interface CategoryOutlook {
  stat: string
  win_prob: number
  mine_now: number
  theirs_now: number
  mine_final: number
  theirs_final: number
}

export interface StartsDay {
  date: string
  mine_starts: number
  mine_open_slots: number
  mine_benched: string[]
  opp_starts: number
  opp_open_slots: number
  opp_benched: string[]
}

export type CellState = 'starts' | 'bench' | 'out'

export interface ScheduleRow {
  player_id: number
  player: string
  status: string
  cells: (CellState | null)[]
}

export interface Matchup {
  opponent: TeamRef | null
  start_date: string | null
  end_date: string | null
  days_left: number
  categories_total: number
  expected_wins: number
  win_prob: number
  my_starts_left: number
  opp_starts_left: number
  points_margin_sd: number | null
  categories: CategoryOutlook[]
  days: StartsDay[]
  schedule: { days: string[]; rows: ScheduleRow[] }
  lineup: LineupAdvice
  today: Today
}

export interface LineupSwap {
  /** Bench player who belongs in today's lineup */
  start: string
  /** Idle starter whose slot he can fill; null: he takes an empty slot */
  replaces: string | null
  slot: string | null
  why: string | null
}

export interface LineupAdvice {
  date: string
  games_started: boolean
  swaps: LineupSwap[]
  ir_candidates: string[]
}

export interface TodayPlayer {
  id: number
  name: string
  status: string
  slot: string | null
  role: 'starts' | 'bench' | 'out'
}

export interface Today {
  date: string
  games_started: boolean
  players: TodayPlayer[]
  open_slots: string[]
  opp_starts: number | null
  opp_open_slots: number | null
}

export interface PlayerRow {
  id: number
  name: string
  pro_team: string
  positions: string[]
  lineup_slot: string | null
  status: string
  /** Long-term per-game value (z-score total) */
  value: number
  /** Next two weeks: current role and form, schedule and injuries */
  short_value: number
  /** Rest of season: long-term value scaled by expected games left */
  ros_value: number
  games_left: number
  ros_games: number
  gp: number
  minutes: number
  fpts: number
  stat_window: string
  stats: Record<string, number>
}

export interface Roster {
  team: TeamRef
  stats: string[]
  players: PlayerRow[]
  /** value = rest-of-season value; reasons = injury timeline or role notes */
  weakest: { name: string; value: number; reasons: string[] }[]
}

export interface FreeAgentRow extends PlayerRow {
  matchup_gain: number
  win_prob_after: number
  best_drop: string | null
  add_date: string | null
  low_sample: boolean
  on_waivers: boolean
  outlook: 'streamer' | 'stash' | 'both' | null
  notes: string[]
}

export interface FreeAgentBoard {
  gain_label: string
  rows: FreeAgentRow[]
}

export interface NewsItem {
  published: string
  headline: string
  story: string
}

export interface PlayerDetail extends PlayerRow {
  owner: string | null
  is_mine: boolean
  expected_return: string | null
  windows: Record<string, Record<string, number>>
  projection_note: string
  projection_weights: Record<string, number>
  upcoming_games: string[]
  news: NewsItem[]
  news_error: string | null
}

export interface TeamRoster {
  team: TeamRef
  players: string[]
}

export interface MoveResult {
  add: string[]
  drop: string[]
  expected_wins_before: number
  expected_wins_after: number
  win_prob_before: number
  win_prob_after: number
  matchup_gain: number
  games_delta: number
  season_value_delta: number
  category_deltas: Record<string, number>
  projected_delta: Record<string, number>
  notes: string[]
  /** Day the move is counted from; earlier days keep the dropped player */
  on_date: string | null
}

export interface PlannedMove {
  date: string | null
  is_today: boolean
  add_id: number
  add: string
  add_positions: string[]
  on_waivers: boolean
  drop: string | null
  fills: string[]
  matchup_gain: number
  win_prob_after: number
  notes: string[]
}

export interface MovePlan {
  gain_label: string
  moves: PlannedMove[]
  total_gain: number
  win_prob_before: number
  win_prob_after: number
  weekly_add_limit: number | null
  adds_used_this_week: number | null
  adds_left: number | null
  capped: boolean
  notes: string[]
}

export interface TradeResult {
  value_change: number
  ros_value_change: number
  ros_games_change: number
  matchup_change: number | null
  per_game_change: Record<string, number>
  z_change: Record<string, number>
  roster_overflow: number
}

export interface Standing extends TeamRef {
  points_for: number
  is_me: boolean
}

export interface Activity {
  date: string
  team: string
  action: string
  player: string
}

export type Position = 'PG' | 'SG' | 'SF' | 'PF' | 'C' | 'G' | 'F'

export type AssistantEvent =
  | { event: 'tool'; data: { name: string; label: string } }
  | { event: 'answer'; data: { text: string } }
  | { event: 'error'; data: { message: string } }

export interface LeagueNotes {
  text: string
}
