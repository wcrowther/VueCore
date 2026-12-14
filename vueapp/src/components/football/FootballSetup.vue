
<script setup>

	const store = useFootballStore()
	const { showFootballSetup } = storeToRefs(store)

</script>

<template>

	<FloaterControl v-model="showFootballSetup" name="FootballSetup" title="Field setup" keepInView
		:initialX="20" :initialY="20" showXY class="bg-white w-80!">
		<div class="p-3 flex flex-col gap-2 text-sm *:mb-0!">
			<TextInput labelName="Center" v-model="store.centerGraphic" placeholder="image url" />
			<TextInput labelName="Left EZ" v-model="store.leftEndzoneGraphic" placeholder="image url" />
			<TextInput labelName="Right EZ" v-model="store.rightEndzoneGraphic" placeholder="image url" />
			<TextInput labelName="Line width" v-model.number="store.lineWidth"
				type="number" min="0.1" max="3" step="0.1" />
			<TextInput labelName="Visible yards" v-model.number="store.visibleYards"
				type="number" min="20" max="120" step="5" />
		</div>
	</FloaterControl>

</template>
