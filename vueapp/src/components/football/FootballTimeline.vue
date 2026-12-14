
<script setup>

	const store = useFootballStore()
	const { showFootballTimeline } = storeToRefs(store)

</script>

<template>

	<FloaterControl v-model="showFootballTimeline" name="FootballTimeline" title="Acts" keepInView
		:initialX="360" :initialY="20" showXY class="bg-white w-140!">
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

</template>
