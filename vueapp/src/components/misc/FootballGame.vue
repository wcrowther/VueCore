<script setup>

	const store = useFootballStore()

	const vertical = computed({
		get: () => store.orientation === 'vertical',
		set: (v) => store.orientation = v ? 'vertical' : 'horizontal'
	})

	const infoKeys = ['ballPosition', 'ballDirection', 'lineOfScrimmage', 'lineOfGain']

	// Only changed fields are written, so unchanged tracks don't get a keyframe on the active act
	const gameInfo = computed({
		get: () => Object.fromEntries(infoKeys.map(k => [k, store[k]])),
		set: (v) => infoKeys.forEach(k => { if (v[k] !== store[k]) store[k] = v[k] })
	})

	const gameSetup = computed(() => ({
		orientation 		: store.orientation,
		visibleYards 		: store.visibleYards,
		lineWidth 			: store.lineWidth,
		centerGraphic 		: store.centerGraphic,
		leftEndzoneGraphic 	: store.leftEndzoneGraphic,
		rightEndzoneGraphic : store.rightEndzoneGraphic,
	}))

	const showActs 	= ref(true)
	const showSetup = ref(false)

	const btn = 'px-4 h-7 rounded-full font-bold text-gray-500 bg-gray-200 hover:bg-gray-300'

</script>

<template>

	<div class="w-full">

		<div class="flex flex-wrap items-center gap-3 mb-3 text-sm">

			<button :class="btn" @click="showActs = !showActs">{{ showActs ? 'Hide' : 'Show' }} acts</button>
			<button :class="btn" @click="showSetup = !showSetup">{{ showSetup ? 'Hide' : 'Show' }} setup</button>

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

		<FloaterControl v-model="showActs" name="FootballActs" title="Acts" keepInView
			:initialX="340" :initialY="200" class="bg-white w-[560px]">
			<div class="p-3">
				<TimelineBar :timeline="store.timeline" />

				<div class="flex flex-wrap items-center gap-1 text-xs">
					<span class="font-bold">Keyframes on act {{ store.timeline.activeAct }}:</span>
					<button v-for="track in store.timeline.trackNames" :key="track"
						class="px-2 h-5 rounded-full border"
						:class="store.timeline.isKeyFrame(track) ? 'bg-amber-400 border-amber-400 text-white font-bold' : 'text-gray-400'"
						:title="store.timeline.isKeyFrame(track) ? 'Click to delete this keyframe (value then holds from an earlier act)' : 'Holding value from an earlier act'"
						@click="store.timeline.deleteKeyframe(track)">{{ track }}</button>
				</div>
			</div>
		</FloaterControl>

		<FloaterControl v-model="showSetup" name="FootballSetup" title="Field setup" keepInView
			:initialX="340" :initialY="420" class="bg-white w-[320px]">
			<div class="p-3 flex flex-col gap-2 text-sm">
				<label class="flex justify-between items-center gap-2">Center <input v-model="store.centerGraphic" placeholder="image url" class="w-48 border rounded px-1" /></label>
				<label class="flex justify-between items-center gap-2">Left EZ <input v-model="store.leftEndzoneGraphic" placeholder="image url" class="w-48 border rounded px-1" /></label>
				<label class="flex justify-between items-center gap-2">Right EZ <input v-model="store.rightEndzoneGraphic" placeholder="image url" class="w-48 border rounded px-1" /></label>
				<label class="flex justify-between items-center gap-2">Line width <input type="number" min="0.1" max="3" step="0.1" v-model.number="store.lineWidth" class="w-16 border rounded px-1" /></label>
				<label class="flex justify-between items-center gap-2">Visible yards <input type="number" min="20" max="120" step="5" v-model.number="store.visibleYards" class="w-16 border rounded px-1" /></label>
			</div>
		</FloaterControl>

	</div>

</template>

