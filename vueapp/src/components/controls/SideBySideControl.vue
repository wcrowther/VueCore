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

	const containerRef = useTemplateRef('containerRef')
	const { width: containerWidth } = useElementSize(containerRef)
	const showTabs = computed(() => props.tabsOnly || containerWidth.value <= props.breakPoint)
	const firstPanelRef = useTemplateRef('firstPanelRef')
	const secondPanelRef = useTemplateRef('secondPanelRef')

</script>

<template>

	<div :id="props.id" ref="containerRef" class="min-w-0">

		<TabsControl v-show="showTabs" :id="props.id + 'Tabs'"
			:tabList="{ First: props.FirstName, Second: props.SecondName }" contentBorder keepAlive>
			<template #First>
				<Teleport v-if="firstPanelRef" :to="firstPanelRef" :disabled="showTabs">
					<slot name="first" />
				</Teleport>
			</template>
			<template #Second>
				<Teleport v-if="secondPanelRef" :to="secondPanelRef" :disabled="showTabs">
					<slot name="second" />
				</Teleport>
			</template>
		</TabsControl>

		<div v-show="!showTabs" class="grid grid-cols-2 gap-4 min-w-0">
			<div ref="firstPanelRef" class="min-w-0 border border-gray-400 bg-white p-5" />
			<div ref="secondPanelRef" class="min-w-0 border border-gray-400 bg-white p-5" />
		</div>

	</div>

</template>
