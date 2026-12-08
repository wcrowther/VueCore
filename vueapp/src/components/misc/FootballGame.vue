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

	const btn = 'px-4 h-7 rounded-full font-bold text-gray-500 bg-gray-200 hover:bg-gray-300'

</script>

<template>

	<div class="w-full">

		<TimelineBar :timeline="store.timeline" />

		<div class="flex flex-wrap items-center gap-x-6 gap-y-1 mb-3 text-sm font-bold">
			<span>{{ store.homeTeam }} {{ store.homeScore }}</span>
			<span>{{ store.awayTeam }} {{ store.awayScore }}</span>
			<span>Q{{ store.quarter }} {{ store.clock }}</span>
			<span>{{ store.downText }}</span>
		</div>

		<div class="flex flex-wrap items-center gap-3 mb-4 text-sm">

			<button :class="btn" @click="vertical = !vertical">{{ vertical ? 'Vertical' : 'Horizontal' }}</button>

			<button :class="btn" @click="store.ballDirection = !store.ballDirection">
				Direction: {{ store.ballDirection ? 'Right' : 'Left' }}
			</button>

			<button :class="btn" @click="store.setLineOfScrimmage(store.ballPosition)">Set scrimmage at ball</button>
			<button :class="btn" @click="store.nextDown()">Next down</button>
			<button :class="btn" @click="store.resetGame()">Reset</button>

			<label>Ball <input type="number" min="0" max="100" :value="Math.round(store.ballPosition)" @change="store.ballPosition = $event.target.valueAsNumber" class="w-16 border rounded px-1" /></label>
			<label>Scrimmage <input type="number" min="0" max="100" :value="Math.round(store.lineOfScrimmage)" @change="store.lineOfScrimmage = $event.target.valueAsNumber" class="w-16 border rounded px-1" /></label>
			<label>Gain <input type="number" min="0" max="100" :value="Math.round(store.lineOfGain)" @change="store.lineOfGain = $event.target.valueAsNumber" class="w-16 border rounded px-1" /></label>
		</div>

		<div class="flex flex-wrap items-center gap-1 mb-4 text-xs">
			<span class="font-bold">Keyframes on act {{ store.timeline.activeAct }}:</span>
			<button v-for="track in store.timeline.trackNames" :key="track"
				class="px-2 h-5 rounded-full border"
				:class="store.timeline.isKeyFrame(track) ? 'bg-amber-400 border-amber-400 text-white font-bold' : 'text-gray-400'"
				:title="store.timeline.isKeyFrame(track) ? 'Click to delete this keyframe (value then holds from an earlier act)' : 'Holding value from an earlier act'"
				@click="store.timeline.deleteKeyframe(track)">{{ track }}</button>
		</div>

		<div class="flex flex-wrap items-center gap-3 mb-4 text-sm">
			<label>Center <input v-model="store.centerGraphic" placeholder="image url" class="w-40 border rounded px-1" /></label>
			<label>Left EZ <input v-model="store.leftEndzoneGraphic" placeholder="image url" class="w-40 border rounded px-1" /></label>
			<label>Right EZ <input v-model="store.rightEndzoneGraphic" placeholder="image url" class="w-40 border rounded px-1" /></label>
			<label>Line width <input type="number" min="0.1" max="3" step="0.1" v-model.number="store.lineWidth" class="w-16 border rounded px-1" /></label>
		</div>

		<FootballField v-model:gameInfo="gameInfo" :gameSetup="gameSetup" />

		<p class="mt-2 text-sm text-gray-500">Drag the football or the blue (scrimmage) / yellow (gain) lines. Right-click the ball to switch direction. Edits become keyframes on the active act and hold on later acts until changed.</p>

	</div>

</template>
