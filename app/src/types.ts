export interface ExerciseLog {
  name: string
  targetReps: number
  actualReps: number
  unit: string
}

export interface IntervalSplit {
  timeSecs: number
  distanceKm: number
  heartRate?: number
}

export interface WorkoutLog {
  id: string
  date: string
  sessionType: string
  distanceKm?: number
  durationMins?: number
  perceivedEffort?: number
  roundsCompleted?: number
  notes?: string
  completed: boolean
  injuryFlag?: boolean
  stravaId?: number
  exerciseLogs?: ExerciseLog[]
  intervalSplits?: IntervalSplit[]
}

export interface TimeTrial {
  id: string
  date: string
  distanceKm: number
  timeSeconds: number
  notes?: string
  temperatureC?: number
  elevationGainM?: number
}

export interface CalibratedZones {
  easy: { min: number; max: number }
  tempo: { min: number; max: number }
  interval: { min: number; max: number }
  racePace: number
  predicted10KMins: number
  calibratedAt: string
  basedOnDistanceKm: number
  basedOnTimeMins: number
  basedOnRawTimeMins?: number
}

export interface PhaseSession {
  title: string
  items: string[]
}

export interface DayTemplate {
  day: string
  type: 'run' | 'strength' | 'conditioning' | 'recovery' | 'rest'
  label: string
  session: PhaseSession
}

export interface Phase {
  number: number
  name: string
  weeks: string
  weekRange: [number, number]
  dateRange: string
  weeklyTarget: string
  focus: string
  paceGuide: { label: string; pace: string }[]
  monday: PhaseSession
  tuesday: PhaseSession
  wednesday: PhaseSession
  thursday: PhaseSession
  friday: PhaseSession
  weekend: PhaseSession
  strengthCircuit?: string[]
  mobilityCircuit?: string[]
  recoveryCircuit?: string[]
  notes?: string[]
}

export type ViewName = 'today' | 'log' | 'progress' | 'plan' | 'strava' | 'rehab'

export interface StravaAthlete {
  id: number
  firstname: string
  lastname: string
  profile_medium: string
}

export interface StravaTokens {
  access_token: string
  refresh_token: string
  expires_at: number
  athlete: StravaAthlete
}

export interface StravaSplit {
  split: number
  distance: number
  elapsed_time: number
  moving_time: number
  average_speed: number
  elevation_difference?: number
  average_heartrate?: number
}

export interface StravaActivity {
  id: number
  name: string
  type: string
  sport_type?: string
  start_date_local: string
  distance: number
  moving_time: number
  total_elevation_gain: number
  average_speed: number
  average_heartrate?: number
  max_heartrate?: number
  average_temp?: number
  workout_type?: number
  splits_metric?: StravaSplit[]
}

// ─── Rehab feature ───────────────────────────────────────────────────────────

export type InjuryType = 'achilles' | 'shins'

export interface CheckIn {
  date: string
  morningPain: number
  stiffnessMins: number
  sessionPain: number
}

export interface RehabExercise {
  id: string
  name: string
  purpose: string
  sets: number
  reps?: number
  holdSecs?: number
  tempo?: string
  restSecs: number
  frequencyPerDay?: number
  frequencyPerWeek?: number
  instructions: string[]
  commonMistakes: string[]
  painGuidance: string
  loadProgression: string
  image: string
  imageAlt: string
}

export interface RehabProgressionTest {
  id: string
  description: string
  inputFields: {
    key: string
    label: string
    type: 'number' | 'boolean'
    unit?: string
  }[]
  passCriteria: string
  evaluate: (values: Record<string, number | boolean>, recentCheckins: CheckIn[]) => boolean
}

export interface RehabStage {
  number: number
  name: string
  durationGuideDays: [number, number]
  summary: string
  runningAllowed: boolean
  runningNote?: string
  crossTrainingNote?: string
  exercises: string[]
  progressionTest: RehabProgressionTest
}

export interface RehabProtocol {
  injuryType: InjuryType
  name: string
  redFlags: string[]
  stages: RehabStage[]
  walkRunProtocol: {
    startStage: number
    rounds: number
    runMins: number
    walkMins: number
    progressionRule: string
  }
  maintenanceNote: string
}

export interface RehabState {
  version: 1
  active: boolean
  injuryType: InjuryType | null
  startDate: string
  currentStage: number
  stageEnteredAt: string
  endedAt?: string
}

export interface TestAttempt {
  id: string
  date: string
  fromStage: number
  toStage: number
  passed: boolean
  values: Record<string, number | boolean>
}

export interface FlareLog {
  date: string
  morningPain: number
  previousPain: number
  action: 'volume_cut' | 'stage_drop'
}
