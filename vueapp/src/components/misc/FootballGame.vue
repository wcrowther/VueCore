<script setup>

	const position 		= ref(50)
	const direction 	= ref(true)
	const vertical 		= ref(false)
	const scrimmage 	= ref(50)
	const gain 			= ref(60)
	const centerGraphic = ref('')
	const leftGraphic 	= ref('')
	const rightGraphic 	= ref('')

	const setScrimmage = () => { scrimmage.value = position.value; gain.value = Math.max(0, Math.min(100, position.value + (direction.value ? 10 : -10))) }

</script>

<template>

	<div class="w-full">

		<div class="flex flex-wrap items-center gap-3 mb-4 text-sm">

			<button class="px-4 h-7 rounded-full font-bold text-gray-500 bg-gray-200 hover:bg-gray-300"
				@click="vertical = !vertical">{{ vertical ? 'Vertical' : 'Horizontal' }}</button>

			<button class="px-4 h-7 rounded-full font-bold text-gray-500 bg-gray-200 hover:bg-gray-300"
				@click="direction = !direction">Direction: {{ direction ? 'Right' : 'Left' }}</button>

			<button class="px-4 h-7 rounded-full font-bold text-gray-500 bg-gray-200 hover:bg-gray-300"
				@click="setScrimmage">Set scrimmage at ball</button>

			<label>Ball <input type="number" min="0" max="100" v-model.number="position" class="w-16 border rounded px-1" /></label>
			<label>Scrimmage <input type="number" min="0" max="100" v-model.number="scrimmage" class="w-16 border rounded px-1" /></label>
			<label>Gain <input type="number" min="0" max="100" v-model.number="gain" class="w-16 border rounded px-1" /></label>
		</div>

		<div class="flex flex-wrap items-center gap-3 mb-4 text-sm">
			<label>Center <input v-model="centerGraphic" placeholder="image url" class="w-40 border rounded px-1" /></label>
			<label>Left EZ <input v-model="leftGraphic" placeholder="image url" class="w-40 border rounded px-1" /></label>
			<label>Right EZ <input v-model="rightGraphic" placeholder="image url" class="w-40 border rounded px-1" /></label>
		</div>

		<FootballField v-model:position="position" v-model:direction="direction"
			:orientation="vertical ? 'vertical' : 'horizontal'"
			:lineOfScrimmage="scrimmage" :lineOfGain="gain"
			:centerGraphic="centerGraphic" :leftEndzoneGraphic="leftGraphic" :rightEndzoneGraphic="rightGraphic" />

		<p class="mt-2 text-sm text-gray-500">Drag the football to move it. Right-click it to switch direction.</p>

	</div>

</template>
