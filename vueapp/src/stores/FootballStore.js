
// Uses Composition Api-style syntax

export const useFootballStore = defineStore('FootballStore', () =>
{
	// State ------------------------------------------------------------------

	// Field
	const orientation 			= ref('horizontal')		// 'horizontal' | 'vertical'
	const visibleYards 			= ref(40)				// vertical only
	const ballPosition 			= ref(25)				// yard 0-100
	const ballDirection 		= ref(true)				// false = left, true = right
	const lineOfScrimmage 		= ref(25)
	const lineOfGain 			= ref(35)
	const centerGraphic 		= ref('')
	const leftEndzoneGraphic 	= ref('')
	const rightEndzoneGraphic 	= ref('')

	// Game
	const homeTeam 				= ref('Home')
	const awayTeam 				= ref('Away')
	const homeScore 			= ref(0)
	const awayScore 			= ref(0)
	const quarter 				= ref(1)
	const clock 				= ref('15:00')
	const down 					= ref(1)
	const possession 			= ref('home')			// 'home' | 'away'
	const homeTimeouts 			= ref(3)
	const awayTimeouts 			= ref(3)

	// Getters ------------------------------------------------------------------

	const yardsToGo = computed(() => Math.abs(lineOfGain.value - lineOfScrimmage.value))

	const downText = computed(() =>
	{
		const suffix = ['th', 'st', 'nd', 'rd', 'th']
		return `${down.value}${suffix[down.value] ?? 'th'} & ${yardsToGo.value}`
	})

	// Actions ------------------------------------------------------------------

	const clampYard = (y) => Math.max(0, Math.min(100, Math.round(y)))

	// Places the ball and both lines for a fresh set of downs in the current direction
	function setLineOfScrimmage(yard)
	{
		ballPosition.value 		= clampYard(yard)
		lineOfScrimmage.value 	= ballPosition.value
		lineOfGain.value 		= clampYard(ballPosition.value + (ballDirection.value ? 10 : -10))
		down.value 				= 1
	}

	function nextDown()
	{
		down.value = down.value >= 4 ? 1 : down.value + 1
	}

	function resetGame()
	{
		homeScore.value = 0
		awayScore.value = 0
		quarter.value 	= 1
		clock.value 	= '15:00'
		homeTimeouts.value = 3
		awayTimeouts.value = 3
		possession.value 	= 'home'
		ballDirection.value = true
		setLineOfScrimmage(25)
	}

	// Return ------------------------------------------------------------------

	return {
		// Refs
		orientation,
		visibleYards,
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

		// actions
		setLineOfScrimmage,
		nextDown,
		resetGame
	}
})
