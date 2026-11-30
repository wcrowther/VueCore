<script setup>

	const store = useFootballStore()

	const vertical = computed({
		get: () => store.orientation === 'vertical',
		set: (v) => store.orientation = v ? 'vertical' : 'horizontal'
	})

	const btn = 'px-4 h-7 rounded-full font-bold text-gray-500 bg-gray-200 hover:bg-gray-300'

</script>

<template>

	<div class="w-full">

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

			<label>Ball <input type="number" min="0" max="100" v-model.number="store.ballPosition" class="w-16 border rounded px-1" /></label>
			<label>Scrimmage <input type="number" min="0" max="100" v-model.number="store.lineOfScrimmage" class="w-16 border rounded px-1" /></label>
			<label>Gain <input type="number" min="0" max="100" v-model.number="store.lineOfGain" class="w-16 border rounded px-1" /></label>
		</div>

		<div class="flex flex-wrap items-center gap-3 mb-4 text-sm">
			<label>Center <input v-model="store.centerGraphic" placeholder="image url" class="w-40 border rounded px-1" /></label>
			<label>Left EZ <input v-model="store.leftEndzoneGraphic" placeholder="image url" class="w-40 border rounded px-1" /></label>
			<label>Right EZ <input v-model="store.rightEndzoneGraphic" placeholder="image url" class="w-40 border rounded px-1" /></label>
		</div>

		<FootballField v-model:ballPosition="store.ballPosition" v-model:ballDirection="store.ballDirection"
			v-model:lineOfScrimmage="store.lineOfScrimmage" v-model:lineOfGain="store.lineOfGain"
			:orientation="store.orientation" :visibleYards="store.visibleYards"
			:centerGraphic="store.centerGraphic" :leftEndzoneGraphic="store.leftEndzoneGraphic"
			:rightEndzoneGraphic="store.rightEndzoneGraphic" />

		<p class="mt-2 text-sm text-gray-500">Drag the football or the blue (scrimmage) / yellow (gain) lines. Right-click the ball to switch direction.</p>

	</div>

</template>
