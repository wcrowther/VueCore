<script setup>

	// Generic acts bar for any useTimeline() result. Pass it reactive(timeline) so refs arrive unwrapped
	// (the store exposes this as `store.timeline`).
	const props = defineProps({
		timeline : { type: Object, required: true },
	})

	const btn 		= 'px-3 h-7 rounded-full font-bold text-gray-500 bg-gray-200 hover:bg-gray-300 disabled:opacity-40'
	const actText 	= computed({
		get: () => props.timeline.activeActItem?.text ?? '',
		set: (v) => props.timeline.setActText(v)
	})

	function confirmDelete()
	{
		if (confirm('Delete this act and its keyframes?')) props.timeline.deleteAct()
	}

</script>

<template>

	<div class="w-full mb-4 text-sm">

		<div class="flex flex-wrap items-center gap-2 mb-2">
			<button :class="btn" title="First act" @click="timeline.goFirst()">«</button>
			<button :class="btn" title="Previous act" :disabled="timeline.isFirst" @click="timeline.goPrev()">‹ Prev</button>
			<button :class="btn" :title="timeline.playing ? 'Stop' : 'Play through the acts'" @click="timeline.togglePlay()">
				{{ timeline.playing ? 'Stop' : 'Play' }}
			</button>
			<button :class="btn" title="Next act" :disabled="timeline.isLast" @click="timeline.goNext()">Next ›</button>
			<button :class="btn" title="Last act" @click="timeline.goLast()">»</button>

			<span class="mx-1 text-gray-300">|</span>

			<button :class="btn" @click="timeline.addAct()">Add act</button>
			<button :class="btn" :disabled="timeline.acts.length <= 1" @click="confirmDelete">Delete act</button>
		</div>

		<div class="flex flex-wrap items-center gap-1 mb-2">
			<button v-for="act in timeline.acts" :key="act.number" :title="act.text || `Act ${act.number}`"
				class="w-8 h-8 rounded-full font-bold border"
				:class="act.number === timeline.activeAct ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-500 hover:bg-gray-100'"
				@click="timeline.goToAct(act.number)">{{ act.number }}</button>
		</div>

		<label class="flex items-center gap-2">
			Act {{ timeline.activeAct }}
			<input v-model="actText" placeholder="What happens in this act?" class="flex-1 border rounded px-2 py-1" />
		</label>

	</div>

</template>
