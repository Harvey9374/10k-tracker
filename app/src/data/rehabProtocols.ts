import type { RehabExercise, RehabProtocol, CheckIn } from '../types'

// ─── Exercises ───────────────────────────────────────────────────────────────
// Edit values here after your physio reviews them.
// Images go in public/images/rehab/<id>.jpg

export const REHAB_EXERCISES: Record<string, RehabExercise> = {

  // ── Achilles exercises ────────────────────────────────────────────────────

  'iso-calf-straight': {
    id: 'iso-calf-straight',
    name: 'Isometric Calf Hold (Straight Knee)',
    purpose: 'Loads the Achilles tendon without movement to reduce pain and maintain strength.',
    sets: 5,
    holdSecs: 45,
    tempo: 'Hold steady — no bouncing',
    restSecs: 90,
    frequencyPerDay: 3,
    instructions: [
      'Stand on the edge of a step with the ball of your foot on the edge and your heel free.',
      'Rise up onto both feet until your calves are fully contracted.',
      'Shift your weight onto the injured leg — take the other foot off the step.',
      'Hold for 30–45 seconds. Breathe normally.',
      'Lower with both feet. Rest 90 seconds before the next set.',
    ],
    commonMistakes: [
      'Letting the ankle roll inward — keep it neutral.',
      'Holding your breath.',
      'Using the wall or rail to reduce load on the calf.',
    ],
    painGuidance: 'Up to 3/10 pain during the hold is acceptable. Pain should not rise after the session. If it rises above 5/10, shorten the hold time.',
    loadProgression: 'Increase hold time from 30 s to 45 s, then reduce rest from 90 s to 60 s. Progress to eccentric heel raises when 5 × 45 s is comfortable.',
    image: '/images/rehab/iso-calf-straight.jpg',
    imageAlt: 'Single-leg isometric calf hold on a step, straight knee',
  },

  'iso-calf-bent': {
    id: 'iso-calf-bent',
    name: 'Isometric Soleus Hold (Bent Knee)',
    purpose: 'Targets the soleus, which forms the lower part of the Achilles tendon.',
    sets: 5,
    holdSecs: 45,
    tempo: 'Hold steady',
    restSecs: 90,
    frequencyPerDay: 3,
    instructions: [
      'Sit on a chair or bench with your foot flat on the floor.',
      'Bend your knee to roughly 90 degrees.',
      'Push the ball of your foot firmly into the floor as if trying to lift your heel — do not actually lift it.',
      'Hold the contraction for 30–45 seconds.',
      'Rest 90 seconds. Repeat 5 times.',
    ],
    commonMistakes: [
      'Leaning forward and using body weight instead of calf strength.',
      'Lifting the heel rather than holding an isometric contraction.',
    ],
    painGuidance: 'Up to 3/10 pain is acceptable. Use this exercise on flare days when standing exercises cause more than 3/10 pain.',
    loadProgression: 'Add a weight plate or loaded backpack on your thigh to increase resistance.',
    image: '/images/rehab/iso-calf-bent.jpg',
    imageAlt: 'Seated isometric soleus hold with bent knee',
  },

  'eccentric-heel-raise-straight': {
    id: 'eccentric-heel-raise-straight',
    name: 'Heel Raise — Straight Knee (Double to Single Leg)',
    purpose: 'Builds calf and Achilles strength through the full range of motion.',
    sets: 3,
    reps: 15,
    tempo: '2 s up, 3 s down — slow lowering phase is key',
    restSecs: 120,
    frequencyPerDay: 1,
    instructions: [
      'Stand on a step with both feet, heels hanging off the edge.',
      'Rise up on both feet — 2 seconds up.',
      'Transfer weight onto the injured leg.',
      'Lower slowly over 3 seconds until your heel is below the step level.',
      'Transfer back to both feet to rise again. That is one rep.',
      'Progress to full single-leg reps (rise and lower on one leg) when 3 × 15 is comfortable.',
    ],
    commonMistakes: [
      'Rushing the lowering phase — the slow lowering is the therapeutic part.',
      'Not going through full range — heel should drop below step level.',
      'Skipping the double-leg assist when first starting.',
    ],
    painGuidance: 'Up to 4/10 pain during the exercise is acceptable. Pain should return to baseline within 24 hours. If morning pain rises the next day, reduce reps by 5.',
    loadProgression: 'Progress from double-to-single leg assist → full single leg → add a loaded backpack → hold a dumbbell.',
    image: '/images/rehab/eccentric-heel-raise-straight.jpg',
    imageAlt: 'Heel raise on a step, straight knee, slow lowering phase',
  },

  'eccentric-heel-raise-bent': {
    id: 'eccentric-heel-raise-bent',
    name: 'Heel Raise — Bent Knee (Soleus Focus)',
    purpose: 'Isolates the soleus with the knee bent at 20–30 degrees, targeting the lower Achilles attachment.',
    sets: 3,
    reps: 15,
    tempo: '2 s up, 3 s down',
    restSecs: 120,
    frequencyPerDay: 1,
    instructions: [
      'Stand on a step as above, but keep a slight bend in the knee throughout — roughly 20–30 degrees.',
      'Rise on both feet, then lower slowly on the injured leg.',
      'Keep the knee angle constant — do not straighten or over-bend it during the movement.',
      'Perform 3 sets of 15. Do these after the straight-knee version.',
    ],
    commonMistakes: [
      'Letting the knee straighten at the top — this takes load off the soleus.',
      'Going too fast on the lowering phase.',
    ],
    painGuidance: 'Same as straight-knee version: up to 4/10 acceptable, monitor morning pain.',
    loadProgression: 'Same progression as straight-knee: double assist → single leg → add load.',
    image: '/images/rehab/eccentric-heel-raise-bent.jpg',
    imageAlt: 'Heel raise on a step, slight knee bend to target soleus',
  },

  'weighted-heel-raise-straight': {
    id: 'weighted-heel-raise-straight',
    name: 'Weighted Single-Leg Heel Raise (Straight Knee)',
    purpose: 'Heavy loading to build tendon stiffness and maximal calf strength.',
    sets: 3,
    reps: 10,
    tempo: '2 s up, 3 s down',
    restSecs: 150,
    frequencyPerWeek: 3,
    instructions: [
      'Hold a dumbbell in the hand on the same side as the injured leg.',
      'Stand on a step on the injured leg alone.',
      'Perform full range heel raises — rise fully, lower to full stretch.',
      'Start with a weight that makes the last 2–3 reps challenging but not painful above 4/10.',
    ],
    commonMistakes: [
      'Choosing too light a weight — heavy loading is the goal at this stage.',
      'Rushing the tempo.',
    ],
    painGuidance: 'Up to 4/10 during the set. No rise in next-morning pain.',
    loadProgression: 'Increase weight by 1–2 kg when 3 × 10 at current weight causes no next-day pain rise.',
    image: '/images/rehab/weighted-heel-raise-straight.jpg',
    imageAlt: 'Weighted single-leg heel raise on a step, straight knee',
  },

  'weighted-heel-raise-bent': {
    id: 'weighted-heel-raise-bent',
    name: 'Weighted Single-Leg Heel Raise (Bent Knee)',
    purpose: 'Heavy soleus loading — the soleus is a key stabiliser for the Achilles during running.',
    sets: 3,
    reps: 10,
    tempo: '2 s up, 3 s down',
    restSecs: 150,
    frequencyPerWeek: 3,
    instructions: [
      'Same as the straight-knee weighted raise, but keep 20–30 degrees of knee bend throughout.',
      'Use a slightly lighter weight than the straight-knee version — the soleus is smaller.',
    ],
    commonMistakes: [
      'Letting the knee drift into full extension.',
    ],
    painGuidance: 'Up to 4/10 acceptable. Monitor next-morning pain.',
    loadProgression: 'Increase weight when pain-free and reps feel easy.',
    image: '/images/rehab/weighted-heel-raise-bent.jpg',
    imageAlt: 'Weighted single-leg heel raise on a step, bent knee',
  },

  'pogo-hops': {
    id: 'pogo-hops',
    name: 'Double-Leg Pogo Hops',
    purpose: 'Introduces spring loading to the Achilles to prepare it for running impact.',
    sets: 3,
    reps: 20,
    tempo: 'Quick, light bounces — minimal ground contact time',
    restSecs: 90,
    frequencyPerWeek: 3,
    instructions: [
      'Stand on both feet with a slight knee bend.',
      'Hop lightly up and down, keeping ankles stiff and ground contact time short.',
      'Think of bouncing off a hot surface — quick and light.',
      'Land softly through the forefoot. Do not let heels crash down.',
      'Start with 3 × 10 and build to 3 × 20 over 1–2 weeks.',
    ],
    commonMistakes: [
      'Heavy landings — the goal is minimal ground contact time.',
      'Starting before Stage 4 is reached.',
    ],
    painGuidance: 'No more than 2/10 pain. If it rises, reduce reps and return to heel raises.',
    loadProgression: 'Progress to single-leg pogo hops, then skipping, then bounding strides.',
    image: '/images/rehab/pogo-hops.jpg',
    imageAlt: 'Double-leg pogo hops — light, stiff-ankle bouncing',
  },

  // ── Shin splints exercises ────────────────────────────────────────────────

  'calf-raise-straight-shin': {
    id: 'calf-raise-straight-shin',
    name: 'Calf Raise — Straight Knee',
    purpose: 'Strengthens the calf to reduce tibial stress during running.',
    sets: 3,
    reps: 15,
    tempo: '2 s up, 3 s down',
    restSecs: 90,
    frequencyPerDay: 1,
    instructions: [
      'Stand on a step on both feet, heels off the edge.',
      'Rise fully and lower slowly until heels are below the step level.',
      'Keep knees straight throughout.',
    ],
    commonMistakes: [
      'Skipping the full lowering — the stretch at the bottom is important.',
      'Going too fast.',
    ],
    painGuidance: 'No pain above 2/10 for shin splints. Stop if you feel shin pain (not calf fatigue).',
    loadProgression: 'Progress to single-leg, then add a backpack load.',
    image: '/images/rehab/calf-raise-straight-shin.jpg',
    imageAlt: 'Double-leg calf raise on a step for shin splints rehabilitation',
  },

  'tibialis-raise': {
    id: 'tibialis-raise',
    name: 'Tibialis Anterior Raise',
    purpose: 'Strengthens the muscle along the shin to balance calf strength and reduce tibial stress.',
    sets: 3,
    reps: 20,
    tempo: 'Controlled — 2 s up, 2 s down',
    restSecs: 60,
    frequencyPerDay: 1,
    instructions: [
      'Stand with your back and heels against a wall, feet 30 cm out from the wall.',
      'Lift both forefeet off the ground by pulling toes toward your shins.',
      'Lower slowly and repeat.',
      'Progress to single-leg when 3 × 20 is easy.',
    ],
    commonMistakes: [
      'Lifting the whole leg instead of just the forefoot.',
      'Rushing the movement.',
    ],
    painGuidance: 'Should be pain-free. If you feel shin pain, reduce reps.',
    loadProgression: 'Add a light resistance band around the foot for extra load.',
    image: '/images/rehab/tibialis-raise.jpg',
    imageAlt: 'Tibialis anterior raise standing against a wall',
  },

  'single-leg-balance': {
    id: 'single-leg-balance',
    name: 'Single-Leg Balance',
    purpose: 'Improves ankle and lower-limb stability to reduce tibial load during running.',
    sets: 3,
    holdSecs: 30,
    restSecs: 30,
    frequencyPerDay: 1,
    instructions: [
      'Stand on the injured leg with a slight knee bend.',
      'Hold for 30 seconds without touching down.',
      'Eyes open to start, then eyes closed to progress.',
      'Further progression: stand on a folded towel or balance board.',
    ],
    commonMistakes: [
      'Locking the knee straight — keep a soft bend.',
      'Letting the hip drop on the standing side.',
    ],
    painGuidance: 'Should be pain-free or no more than 1/10.',
    loadProgression: 'Eyes closed → unstable surface → add arm movements or catch a ball.',
    image: '/images/rehab/single-leg-balance.jpg',
    imageAlt: 'Single-leg balance on one foot, slight knee bend',
  },

  'single-leg-squat-shin': {
    id: 'single-leg-squat-shin',
    name: 'Single-Leg Squat',
    purpose: 'Builds quad, glute and hip strength to reduce load on the tibia during running.',
    sets: 3,
    reps: 10,
    tempo: '3 s down, 1 s up',
    restSecs: 90,
    frequencyPerWeek: 3,
    instructions: [
      'Stand on the injured leg, hands on hips.',
      'Slowly lower into a squat to roughly 60 degrees of knee bend — do not go further if painful.',
      'Keep your knee tracking over your second toe — do not let it cave inward.',
      'Push back up to standing.',
    ],
    commonMistakes: [
      'Knee caving inward — this increases tibial torsion.',
      'Leaning heavily to one side.',
    ],
    painGuidance: 'Up to 2/10 shin pain acceptable. Stop if sharp pain.',
    loadProgression: 'Increase depth, then add a dumbbell, then Bulgarian split squat.',
    image: '/images/rehab/single-leg-squat-shin.jpg',
    imageAlt: 'Single-leg squat on injured leg, knee tracking over toes',
  },

  'hip-abductor-side-lying': {
    id: 'hip-abductor-side-lying',
    name: 'Side-Lying Hip Abduction',
    purpose: 'Strengthens the hip abductors to reduce tibial stress during the running stance phase.',
    sets: 3,
    reps: 15,
    tempo: '2 s up, 2 s down',
    restSecs: 60,
    frequencyPerWeek: 3,
    instructions: [
      'Lie on your side with your body in a straight line.',
      'Keep your top leg straight and toes pointing slightly downward.',
      'Lift the top leg to about 30–40 degrees, hold briefly, then lower slowly.',
      'Do not let the hip rock backward — keep the movement pure.',
    ],
    commonMistakes: [
      'Rotating the hip to get the leg higher.',
      'Letting the leg drift forward.',
    ],
    painGuidance: 'Should be pain-free in the hip. No shin pain expected.',
    loadProgression: 'Add a resistance band above the knee.',
    image: '/images/rehab/hip-abductor-side-lying.jpg',
    imageAlt: 'Side-lying hip abduction exercise',
  },
}

// ─── Protocols ───────────────────────────────────────────────────────────────

export const REHAB_PROTOCOLS: Record<string, RehabProtocol> = {

  achilles: {
    injuryType: 'achilles',
    name: 'Achilles Tendinopathy (Mid-Portion)',
    redFlags: [
      'A sudden pop or snap during activity',
      'A gap you can feel in the tendon above the heel',
      'Bruising spreading up the back of the leg',
      'You cannot perform a single-leg heel raise at all',
      'Pain at night when resting',
      'Swelling that is getting worse day on day',
    ],
    stages: [
      {
        number: 1,
        name: 'Settle',
        durationGuideDays: [3, 7],
        summary: 'Reduce tendon irritation with isometric loading. No running. No single-leg balance required at this stage.',
        runningAllowed: false,
        crossTrainingNote: 'Easy cycling or swimming is allowed if pain stays at 3/10 or below. No hills on the bike. Start with the seated isometric only (iso-calf-bent) — it requires no balance. Only attempt the standing version (iso-calf-straight) once you can briefly shift weight onto the ankle without pain.',
        exercises: ['iso-calf-bent', 'iso-calf-straight'],
        progressionTest: {
          id: 'ach-1-to-2',
          description: 'Stage 1 → 2: Morning pain 3/10 or below for 3 consecutive days, and isometric holds completing at 3/10 or below.',
          inputFields: [
            { key: 'morningPainDays', label: 'Morning pain ≤ 3/10 for how many consecutive days?', type: 'number', unit: 'days' },
            { key: 'holdPain', label: 'Pain during isometric holds (0–10)', type: 'number' },
          ],
          passCriteria: 'morningPainDays ≥ 3 AND holdPain ≤ 3 AND morning check-in pain ≤ 3 for last 3 days',
          evaluate: (values: Record<string, number | boolean>, checkins: CheckIn[]) => {
            const recentPains = checkins.slice(-3).map((c: CheckIn) => c.morningPain)
            const allLow = recentPains.length >= 3 && recentPains.every((p: number) => p <= 3)
            return (
              allLow &&
              (values.morningPainDays as number) >= 3 &&
              (values.holdPain as number) <= 3
            )
          },
        },
      },
      {
        number: 2,
        name: 'Strength',
        durationGuideDays: [14, 21],
        summary: 'Build calf and Achilles strength through heel raises. Single-leg balance on a flat surface introduced here — not required in Stage 1.',
        runningAllowed: false,
        crossTrainingNote: 'Cycling and swimming continue. Easy flat walking encouraged.',
        exercises: ['eccentric-heel-raise-straight', 'eccentric-heel-raise-bent', 'iso-calf-straight', 'iso-calf-bent'],
        progressionTest: {
          id: 'ach-2-to-3',
          description: 'Stage 2 → 3: 20 single-leg heel raises on the injured side at 3/10 pain or below.',
          inputFields: [
            { key: 'singleLegReps', label: 'Single-leg heel raises completed (stop if pain > 3/10)', type: 'number', unit: 'reps' },
            { key: 'peakPain', label: 'Peak pain during the test (0–10)', type: 'number' },
          ],
          passCriteria: 'singleLegReps ≥ 20 AND peakPain ≤ 3',
          evaluate: (values: Record<string, number | boolean>) => (
            (values.singleLegReps as number) >= 20 &&
            (values.peakPain as number) <= 3
          ),
        },
      },
      {
        number: 3,
        name: 'Heavy Strength + Return to Run',
        durationGuideDays: [21, 42],
        summary: 'Introduce heavy loading 3×/week. Walk-run sessions on alternate days.',
        runningAllowed: true,
        runningNote: 'Walk-run protocol only. No continuous running yet. Alternate days.',
        exercises: ['weighted-heel-raise-straight', 'weighted-heel-raise-bent', 'eccentric-heel-raise-straight', 'eccentric-heel-raise-bent'],
        progressionTest: {
          id: 'ach-3-to-4',
          description: 'Stage 3 → 4: 25 single-leg heel raises at 2/10 or below, plus 20 double-leg pogo hops at 2/10 or below.',
          inputFields: [
            { key: 'singleLegReps', label: 'Single-leg heel raises completed', type: 'number', unit: 'reps' },
            { key: 'heelRaisePain', label: 'Peak pain during heel raises (0–10)', type: 'number' },
            { key: 'pogoPain', label: 'Peak pain during 20 pogo hops (0–10)', type: 'number' },
          ],
          passCriteria: 'singleLegReps ≥ 25 AND heelRaisePain ≤ 2 AND pogoPain ≤ 2',
          evaluate: (values: Record<string, number | boolean>) => (
            (values.singleLegReps as number) >= 25 &&
            (values.heelRaisePain as number) <= 2 &&
            (values.pogoPain as number) <= 2
          ),
        },
      },
      {
        number: 4,
        name: 'Spring Loading',
        durationGuideDays: [14, 28],
        summary: 'Introduce plyometrics and continuous easy running. Build volume gradually.',
        runningAllowed: true,
        runningNote: 'Continuous easy running. No hills. No speed work. Volume rises by no more than 10% per week.',
        exercises: ['pogo-hops', 'weighted-heel-raise-straight', 'weighted-heel-raise-bent'],
        progressionTest: {
          id: 'ach-4-to-5',
          description: 'Stage 4 → 5: 30 minutes continuous easy running with no rise in next-morning pain, plus 20 single-leg hops at 2/10 or below.',
          inputFields: [
            { key: 'continuousRunMins', label: 'Continuous easy running completed (minutes)', type: 'number', unit: 'mins' },
            { key: 'nextMorningPain', label: 'Morning pain the day after the test run (0–10)', type: 'number' },
            { key: 'singleLegHopPain', label: 'Peak pain during 20 single-leg hops (0–10)', type: 'number' },
          ],
          passCriteria: 'continuousRunMins ≥ 30 AND nextMorningPain ≤ 2 AND singleLegHopPain ≤ 2',
          evaluate: (values: Record<string, number | boolean>) => (
            (values.continuousRunMins as number) >= 30 &&
            (values.nextMorningPain as number) <= 2 &&
            (values.singleLegHopPain as number) <= 2
          ),
        },
      },
      {
        number: 5,
        name: 'Back to Full Plan',
        durationGuideDays: [14, 28],
        summary: 'Reintroduce intensity in order: strides, tempo, intervals, sprints. Keep heel raises twice a week for maintenance.',
        runningAllowed: true,
        runningNote: 'Strides first, then tempo, then intervals, then sprints. Keep heavy heel raises twice a week indefinitely.',
        exercises: ['weighted-heel-raise-straight', 'weighted-heel-raise-bent'],
        progressionTest: {
          id: 'ach-complete',
          description: 'Full plan re-entry: 2 quality sessions (tempo or intervals) with no flare in the following 48 hours.',
          inputFields: [
            { key: 'qualitySessions', label: 'Quality sessions completed without flare', type: 'number', unit: 'sessions' },
            { key: 'postSessionPain', label: 'Morning pain after last quality session (0–10)', type: 'number' },
          ],
          passCriteria: 'qualitySessions ≥ 2 AND postSessionPain ≤ 2',
          evaluate: (values: Record<string, number | boolean>) => (
            (values.qualitySessions as number) >= 2 &&
            (values.postSessionPain as number) <= 2
          ),
        },
      },
    ],
    walkRunProtocol: {
      startStage: 3,
      rounds: 10,
      runMins: 1,
      walkMins: 1,
      progressionRule: 'Progress only when the previous session caused no rise in next-morning pain. Increase run time per round first (1→2→3→5 mins), then reduce walk time (1→0.5→0 mins). Goal: 30 minutes continuous running.',
    },
    maintenanceNote: 'Keep heavy single-leg heel raises (straight and bent knee) twice a week indefinitely once back on the full plan.',
  },

  shins: {
    injuryType: 'shins',
    name: 'Shin Splints (Medial Tibial Stress Syndrome)',
    redFlags: [
      'Pain at a single bony spot on the shin rather than along the whole shin',
      'Pain at night when resting',
      'Swelling over the shin that is getting worse',
      'Shin pain that gets worse as you run rather than easing after a warm-up',
      'You cannot hop on the injured leg without sharp pain',
    ],
    stages: [
      {
        number: 1,
        name: 'Settle',
        durationGuideDays: [5, 10],
        summary: 'No running. Calf and tibialis strengthening only — no single-leg balance required at this stage.',
        runningAllowed: false,
        crossTrainingNote: 'Pool running, cycling and swimming allowed if pain stays at 3/10 or below. Single-leg balance work starts in Stage 2 once walking is pain-free.',
        exercises: ['calf-raise-straight-shin', 'tibialis-raise'],
        progressionTest: {
          id: 'shin-1-to-2',
          description: 'Stage 1 → 2: Pain-free walking AND morning pain 2/10 or below for 3 consecutive days.',
          inputFields: [
            { key: 'painFreeWalking', label: 'Walking is pain-free?', type: 'boolean' },
            { key: 'morningPainDays', label: 'Morning pain ≤ 2/10 for how many consecutive days?', type: 'number', unit: 'days' },
          ],
          passCriteria: 'painFreeWalking = true AND morningPainDays ≥ 3',
          evaluate: (values: Record<string, number | boolean>, checkins: CheckIn[]) => {
            const recentPains = checkins.slice(-3).map((c: CheckIn) => c.morningPain)
            const allLow = recentPains.length >= 3 && recentPains.every((p: number) => p <= 2)
            return (
              values.painFreeWalking === true &&
              (values.morningPainDays as number) >= 3 &&
              allLow
            )
          },
        },
      },
      {
        number: 2,
        name: 'Strength and Impact Prep',
        durationGuideDays: [14, 21],
        summary: 'Loaded strength work, single-leg balance and hip work introduced here for the first time.',
        runningAllowed: false,
        crossTrainingNote: 'Cross-training continues. Short, flat walks fine. Single-leg balance starts eyes open on a flat surface — progress to eyes closed only when 30 s is comfortable.',
        exercises: ['calf-raise-straight-shin', 'tibialis-raise', 'single-leg-balance', 'single-leg-squat-shin', 'hip-abductor-side-lying'],
        progressionTest: {
          id: 'shin-2-to-3',
          description: 'Stage 2 → 3: 10 single-leg hops pain-free AND no tenderness when pressing firmly along the shin.',
          inputFields: [
            { key: 'singleLegHops', label: 'Single-leg hops completed pain-free', type: 'number', unit: 'hops' },
            { key: 'shinTender', label: 'Tenderness when pressing along the shin?', type: 'boolean' },
          ],
          passCriteria: 'singleLegHops ≥ 10 AND shinTender = false',
          evaluate: (values: Record<string, number | boolean>) => (
            (values.singleLegHops as number) >= 10 &&
            values.shinTender === false
          ),
        },
      },
      {
        number: 3,
        name: 'Return to Run',
        durationGuideDays: [14, 28],
        summary: 'Walk-run protocol on alternate days. Continue strength work.',
        runningAllowed: true,
        runningNote: 'Walk-run protocol only. Flat surfaces only. No speed.',
        exercises: ['calf-raise-straight-shin', 'tibialis-raise', 'single-leg-squat-shin', 'hip-abductor-side-lying'],
        progressionTest: {
          id: 'shin-3-to-4',
          description: 'Stage 3 → 4: 20 single-leg hops pain-free AND walk-run sessions causing no rise in next-day pain.',
          inputFields: [
            { key: 'singleLegHops', label: 'Single-leg hops completed pain-free', type: 'number', unit: 'hops' },
            { key: 'nextDayPainFree', label: 'Walk-run sessions with no next-day pain rise?', type: 'boolean' },
          ],
          passCriteria: 'singleLegHops ≥ 20 AND nextDayPainFree = true',
          evaluate: (values: Record<string, number | boolean>) => (
            (values.singleLegHops as number) >= 20 &&
            values.nextDayPainFree === true
          ),
        },
      },
      {
        number: 4,
        name: 'Continuous Easy Running',
        durationGuideDays: [14, 21],
        summary: 'Build continuous running volume at easy pace. No speed work.',
        runningAllowed: true,
        runningNote: 'Continuous easy running. Volume rises by no more than 10–20% per week. Flat routes only.',
        exercises: ['calf-raise-straight-shin', 'tibialis-raise', 'single-leg-squat-shin', 'hip-abductor-side-lying'],
        progressionTest: {
          id: 'shin-4-to-5',
          description: 'Stage 4 → 5: 30 minutes continuous easy running with no rise in next-morning pain.',
          inputFields: [
            { key: 'continuousRunMins', label: 'Continuous running completed (minutes)', type: 'number', unit: 'mins' },
            { key: 'nextMorningPain', label: 'Morning pain the day after (0–10)', type: 'number' },
          ],
          passCriteria: 'continuousRunMins ≥ 30 AND nextMorningPain ≤ 2',
          evaluate: (values: Record<string, number | boolean>) => (
            (values.continuousRunMins as number) >= 30 &&
            (values.nextMorningPain as number) <= 2
          ),
        },
      },
      {
        number: 5,
        name: 'Back to Full Plan',
        durationGuideDays: [14, 28],
        summary: 'Reintroduce speed work in order: strides, tempo, intervals, sprints. Keep single-leg stability work in the plan permanently.',
        runningAllowed: true,
        runningNote: 'Strides → tempo → intervals → sprints. Keep tibialis raises and single-leg squats twice a week indefinitely.',
        exercises: ['calf-raise-straight-shin', 'tibialis-raise', 'single-leg-squat-shin', 'hip-abductor-side-lying'],
        progressionTest: {
          id: 'shin-complete',
          description: 'Full plan re-entry: 2 quality sessions with no flare in the 48 hours after each.',
          inputFields: [
            { key: 'qualitySessions', label: 'Quality sessions completed without flare', type: 'number', unit: 'sessions' },
            { key: 'postSessionPain', label: 'Morning pain after last quality session (0–10)', type: 'number' },
          ],
          passCriteria: 'qualitySessions ≥ 2 AND postSessionPain ≤ 2',
          evaluate: (values: Record<string, number | boolean>) => (
            (values.qualitySessions as number) >= 2 &&
            (values.postSessionPain as number) <= 2
          ),
        },
      },
    ],
    walkRunProtocol: {
      startStage: 3,
      rounds: 10,
      runMins: 1,
      walkMins: 1,
      progressionRule: 'Progress only when the previous session caused no rise in next-morning shin pain. Increase run time per round first, then reduce walk time. Goal: 30 minutes continuous running.',
    },
    maintenanceNote: 'Keep tibialis raises, single-leg squats and hip abductor work twice a week indefinitely. Keep easy pace conservative — shin splints often recur when mileage increases too fast.',
  },
}

// ─── Flare thresholds ────────────────────────────────────────────────────────
// Edit these after physio review.
export const FLARE_RULES = {
  morningPainThreshold: 3,
  riseThreshold: 2,
  volumeCutPercent: 50,
  flareWindowDays: 7,
  flaresBeforeStageDrop: 2,
} as const

// ─── Disclaimer ──────────────────────────────────────────────────────────────
export const MEDICAL_DISCLAIMER =
  'This is general guidance only, not medical advice. Have your physio review these values before following the protocol.'
