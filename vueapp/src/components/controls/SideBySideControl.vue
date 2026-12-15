<script setup>

	import { useElementSize } from '@vueuse/core'

	const props = defineProps(
	{
		id:			{ type: String, default: 'SideBySideControl' },
		breakPoint:	{ type: Number, default: 768 },
		FirstName:	{ type: String, default: 'First' },
		SecondName:	{ type: String, default: 'Second' },
		tabsOnly:	{ type: Boolean, default: false },
	})

	const containerRef = ref(null)
	const { width: containerWidth } = useElementSize(containerRef)
	const tabList = computed(() => ({ First: props.FirstName, Second: props.SecondName }))

</script>

<template>

	<div :id="props.id" ref="containerRef" class="min-w-0">

		<TabsControl v-if="props.tabsOnly || containerWidth <= props.breakPoint"
			:id="props.id + 'Tabs'" :tabList contentBorder>
			<template #First>
				<slot name="first" />
			</template>
			<template #Second>
				<slot name="second" />
			</template>
		</TabsControl>

		<div v-else class="grid grid-cols-2 gap-4 min-w-0">
			<div class="min-w-0 border border-gray-400 bg-white p-5">
				<slot name="first" />
			</div>
			<div class="min-w-0 border border-gray-400 bg-white p-5">
				<slot name="second" />
			</div>
		</div>

	</div>

</template>
