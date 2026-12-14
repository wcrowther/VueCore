<script setup>

	const store = useFootballStore()

	const vertical = computed(
	{
		get: () => store.orientation === 'vertical',
		set: (v) => store.orientation = v ? 'vertical' : 'horizontal'
	})

	const infoKeys = ['ballPosition', 'ballDirection', 'lineOfScrimmage', 'lineOfGain']

	// Only changed fields are written, so unchanged tracks don't get a keyframe on the active act
	const gameInfo = computed({
		get: () => Object.fromEntries(infoKeys.map(k => [k, store[k]])),
		set: (v) => infoKeys.forEach(k => { if (v[k] !== store[k]) store[k] = v[k] })
	})

	const gameSetup = computed(() => (
	{
		orientation 		: store.orientation,
		visibleYards 		: store.visibleYards,
		lineWidth 			: store.lineWidth,
		centerGraphic 		: store.centerGraphic,
		leftEndzoneGraphic 	: store.leftEndzoneGraphic,
		rightEndzoneGraphic : store.rightEndzoneGraphic,
	}))

	const { showFootballTimeline, showFootballSetup } = storeToRefs(store)

	const btn = 'px-4 h-7 rounded-full font-bold text-gray-500 bg-gray-200 hover:bg-gray-300'

</script>

<template>

	<div class="w-full">

		<div class="flex flex-wrap items-center gap-3 mb-3 text-sm">

			<button :class="btn" @click="showFootballTimeline = !showFootballTimeline">{{ showFootballTimeline ? 'Hide' : 'Show' }} acts</button>
			<button :class="btn" @click="showFootballSetup = !showFootballSetup">{{ showFootballSetup ? 'Hide' : 'Show' }} setup</button>

			<button :class="btn" @click="vertical = !vertical">{{ vertical ? 'Vertical' : 'Horizontal' }}</button>

			<button :class="btn" @click="store.ballDirection = !store.ballDirection">
				Direction: {{ store.ballDirection ? 'Right' : 'Left' }}
			</button>

			<button :class="btn" @click="store.setLineOfScrimmage(store.ballPosition)">Set scrimmage at ball</button>
			<button :class="btn" @click="store.nextDown()">Next down</button>
			<button :class="btn" @click="store.resetGame()">Reset</button>

		</div>

		<div class="flex flex-nowrap items-center gap-3 mb-3 text-sm">
			<label class="whitespace-nowrap">Ball <input type="number" min="0" max="100" :value="Math.round(store.ballPosition)" @change="store.ballPosition = $event.target.valueAsNumber" class="w-16 border rounded px-1" /></label>
			<label class="whitespace-nowrap">Scrimmage <input type="number" min="0" max="100" :value="Math.round(store.lineOfScrimmage)" @change="store.lineOfScrimmage = $event.target.valueAsNumber" class="w-16 border rounded px-1" /></label>
			<label class="whitespace-nowrap">Gain <input type="number" min="0" max="100" :value="Math.round(store.lineOfGain)" @change="store.lineOfGain = $event.target.valueAsNumber" class="w-16 border rounded px-1" /></label>
		</div>

		<!-- scoreboard, centered over the field -->
		<div class="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 mb-2 text-sm font-bold">
			<span>{{ store.homeTeam }} {{ store.homeScore }}</span>
			<span>{{ store.awayTeam }} {{ store.awayScore }}</span>
			<span>Q{{ store.quarter }} {{ store.clock }}</span>
			<span>{{ store.downText }}</span>
		</div>

		<FootballField v-model:gameInfo="gameInfo" :gameSetup="gameSetup" />

		<p class="mt-2 text-sm text-gray-500">Drag the football or the blue (scrimmage) / yellow (gain) lines. Right-click the ball to switch direction. Edits become keyframes on the active act and hold on later acts until changed.</p>

		<FootballTimeline />

		<FootballSetup />

	</div>

</template>

