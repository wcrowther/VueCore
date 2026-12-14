
// Uses Composition Api-style syntax

// Game state that changes over time lives on the timeline (each key is a track). View settings do not.
const trackDefs =
{
	ballPosition 		: { default: 25, tween: true },		// yard 0-100
	ballDirection 		: { default: true },				// false = left, true = right
	lineOfScrimmage 	: { default: 25, tween: true },
	lineOfGain 			: { default: 35, tween: true },
	homeScore 			: { default: 0 },
	awayScore 			: { default: 0 },
	quarter 			: { default: 1 },
	clock 				: { default: '15:00' },
	down 				: { default: 1 },
	possession 			: { default: 'home' },				// 'home' | 'away'
	homeTimeouts 		: { default: 3 },
	awayTimeouts 		: { default: 3 },
}

// A short demo drive so a fresh timeline has something to play
const seedActs =
[
	{ number: 1, text: 'Kickoff return to the 25' },
	{ number: 2, text: 'Run up the middle' },
	{ number: 3, text: 'Pass for the first down' },
	{ number: 4, text: 'Deep completion' },
	{ number: 5, text: 'Touchdown' },
]

const seedFrame = (act, values) => Object.entries(values).map(([track, value]) => ({ track, act, value }))

const seedKeyframes =
[
	...seedFrame(1, { ballPosition: 25, lineOfScrimmage: 25, lineOfGain: 35, down: 1, clock: '15:00' }),
	...seedFrame(2, { ballPosition: 31, lineOfScrimmage: 31, down: 2, clock: '14:12' }),
	...seedFrame(3, { ballPosition: 38, lineOfScrimmage: 38, lineOfGain: 48, down: 1, clock: '13:20' }),
	...seedFrame(4, { ballPosition: 62, lineOfScrimmage: 62, lineOfGain: 72, clock: '12:05' }),
	...seedFrame(5, { ballPosition: 100, lineOfScrimmage: 100, lineOfGain: 100, homeScore: 6, clock: '11:40' }),
]

export const useFootballStore = defineStore('FootballStore', () =>
{
	// Timeline ------------------------------------------------------------------

	const tl = useTimeline({ storageKey: 'footballTimeline', tracks: trackDefs, acts: seedActs, keyframes: seedKeyframes })

	// Reactive view of the timeline (unwrapped refs) for components such as TimelineBar
	const timeline = reactive(tl)

	// State ------------------------------------------------------------------

	// Timeline-driven: reads give the value at the active act, writes create/update a keyframe on it
	const ballPosition 			= tl.useTrack('ballPosition')
	const ballDirection 		= tl.useTrack('ballDirection')
	const lineOfScrimmage 		= tl.useTrack('lineOfScrimmage')
	const lineOfGain 			= tl.useTrack('lineOfGain')
	const homeScore 			= tl.useTrack('homeScore')
	const awayScore 			= tl.useTrack('awayScore')
	const quarter 				= tl.useTrack('quarter')
	const clock 				= tl.useTrack('clock')
	const down 					= tl.useTrack('down')
	const possession 			= tl.useTrack('possession')
	const homeTimeouts 			= tl.useTrack('homeTimeouts')
	const awayTimeouts 			= tl.useTrack('awayTimeouts')

	// View settings (not on the timeline)
	const orientation 			= ref('horizontal')		// 'horizontal' | 'vertical'
	const visibleYards 			= ref(40)				// vertical only
	const lineWidth 			= ref(0.6)				// ball / scrimmage / gain line width
	const centerGraphic 		= ref('')
	const leftEndzoneGraphic 	= ref('')
	const rightEndzoneGraphic 	= ref('')
	const homeTeam 				= ref('Home')
	const awayTeam 				= ref('Away')
	const showFootballTimeline  = useLocalStorage('showFootballTimeline', false)
	const showFootballSetup  	= useLocalStorage('showFootballSetup', false)


	// Getters ------------------------------------------------------------------

	const yardsToGo = computed(() => Math.round(Math.abs(lineOfGain.value - lineOfScrimmage.value)))

	const downText = computed(() =>
	{
		const suffix = ['th', 'st', 'nd', 'rd', 'th']
		return `${down.value}${suffix[down.value] ?? 'th'} & ${yardsToGo.value}`
	})

	// Actions ------------------------------------------------------------------

	const clampYard = (y) => Math.max(0, Math.min(100, Math.round(y)))

	// Places the ball and both lines for a fresh set of downs in the current direction (keyframes on the active act)
	const setLineOfScrimmage = (yard) =>
	{
		ballPosition.value 		= clampYard(yard)
		lineOfScrimmage.value 	= ballPosition.value
		lineOfGain.value 		= clampYard(ballPosition.value + (ballDirection.value ? 10 : -10))
		down.value 				= 1
	}

	const nextDown = () => down.value = down.value >= 4 ? 1 : down.value + 1
	const resetGame = () => tl.reset() // Restores the demo timeline and returns to the first act

	// Return ------------------------------------------------------------------

	return {
		// Refs
		timeline,
		orientation,
		visibleYards,
		lineWidth,
		ballPosition,
		ballDirection,
		lineOfScrimmage,
		lineOfGain,
		centerGraphic,
		leftEndzoneGraphic,
		rightEndzoneGraphic,
		homeTeam,
		awayTeam,
		homeScore,
		awayScore,
		quarter,
		clock,
		down,
		possession,
		homeTimeouts,
		awayTimeouts,
		yardsToGo,
		downText,
		showFootballTimeline,
		showFootballSetup,

		// actions
		setLineOfScrimmage,
		nextDown,
		resetGame
	}
})
