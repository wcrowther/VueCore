<script setup>

	import { useElementSize } from '@vueuse/core'

	const props = defineProps(
	{
		id:			{ type: String, default: 'SideBySideControl' },
		breakPoint:	{ type: Number, default: 768 },
		FirstTitle:	{ type: String, default: 'First' },
		SecondTitle:	{ type: String, default: 'Second' },
		tabsOnly:	{ type: Boolean, default: false },
		hideTitles:	{ type: Boolean, default: false },
	})
	const activeTab = defineModel('activeTab', { type: [String, Number], default: '' })
	
	const firstPanelRef 			= useTemplateRef('firstPanelRef')
	const secondPanelRef 			= useTemplateRef('secondPanelRef')
	const rightRef 					= useTemplateRef('rightRef')
	const containerRef 				= useTemplateRef('containerRef')
	const { width: containerWidth } = useElementSize(containerRef)
	const showTabs 					= computed(() => props.tabsOnly || containerWidth.value <= props.breakPoint)


</script>

<template>

	<div :id="props.id" ref="containerRef" class="min-w-0">

		<TabsControl v-show="showTabs" :id="props.id + 'Tabs'" v-model:activeTab="activeTab"
			:tabList="{ First: props.FirstTitle, Second: props.SecondTitle }" contentBorder keepAlive>

			<template #Right>
				<Teleport v-if="rightRef" :to="rightRef" :disabled="showTabs">
					<slot name="right" />
				</Teleport>
			</template>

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

		<div v-show="!showTabs">
			<div ref="rightRef" :class="{ 'flex justify-end items-center gap-2 h-9': $slots.right }" />
			<div class="grid grid-cols-2 gap-4 min-w-0">
				<div class="min-w-0">
					<div v-if="!props.hideTitles" class="font-bold mb-2">{{ props.FirstTitle }}</div>
					<div ref="firstPanelRef" class="min-w-0 border border-gray-400 bg-white p-5" />
				</div>
				<div class="min-w-0">
					<div v-if="!props.hideTitles" class="font-bold mb-2">{{ props.SecondTitle }}</div>
					<div ref="secondPanelRef" class="min-w-0 border border-gray-400 bg-white p-5" />
				</div>
			</div>
		</div>

	</div>

</template>
