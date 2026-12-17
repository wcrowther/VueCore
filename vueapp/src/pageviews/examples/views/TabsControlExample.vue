<script setup>

	const tabValue = ref('First')

	const primitiveTabs = ['First', 'Second', 'Third']

	const lookupTabs =
	{
		apples: 'Apples',
		bananas: 'Bananas',
		oranges: 'Oranges'
	}

	const radiationTabs =
	[
		{ id: 1, title: 'Alpha', description: 'A heavy, positively charged particle consisting of two protons and two neutrons (identical to a helium nucleus)' },
		{ id: 2, title: 'Beta', description: 'Small, fast-moving electrons ejected from an unstable atom\'s nucleus.' },
		{ id: 3, title: 'Gamma', description: 'Unlike alpha and beta particles, gamma rays are pure, high-energy electromagnetic waves. They have no mass and no electrical charge' },
	]

</script>

<template>

	<PageTitleBox pageTitle="TabsFlowBar Example">

		<ListButton v-model:value="tabValue" :rangeList="primitiveTabs" 
			class="w-fit !bg-white border border-color-dark-blue !text-color-dark-blue" />

	</PageTitleBox>

	<InfoBox>
		These examples show how TabsControl creates tabs from different list formats and displays
		the corresponding named slot.
	</InfoBox>

	<HelpBox>
		<div class="mb-3">
			Use <b>v-model:activeTab</b> to control the selected tab from outside the control.
			If the model is invalid, the control uses its internal selection or defaults to the first tab.
		</div>
		<div>
			By default, switching tabs unmounts the previous tab's content. Set <b>keepAlive</b>
			to keep all tab content mounted and preserve its local state.
		</div>
	</HelpBox>

	<div class="font-bold mb-2">
		Primitive list (strings/numbers)
	</div>
	<p class="text-sm mb-5">
		Each list value identifies a tab and its named slot; these values are also displayed as labels.
		The button above shares the selected value, so either control can change the active tab.
	</p>

	<TabsControl v-model:activeTab="tabValue" :tabList="primitiveTabs" 
		altDesign class="mb-7" contentBorder :minHeight="100">

		<template #First>
			<div class="p-5">
				<div class="font-bold mb-3">First Content</div>
			</div>
		</template>
		<template #Second>
			<div class="p-5">
				<div class="font-bold mb-3">Second Content</div>
			</div>
		</template>
		<template #Third>
			<div class="p-5">
				<div class="font-bold text-red mb-3">Important</div>
			</div>
		</template>

	</TabsControl>

	<div class="font-bold mb-2">
		Lookup object (uses value as default)
	</div>
	<p class="text-sm mb-5">
		Object keys identify the tabs and their slots; object values provide the displayed labels.
		For example, <code>apples</code> selects the <code>#apples</code> slot and displays "Apples".
	</p>

	<TabsControl :tabList="lookupTabs" class="mb-7" contentBorder :minHeight="100">

		<template #apples>
			<div class="p-5">
				<div class="font-bold mb-3">Apples Content</div>
			</div>
		</template>
		<template #bananas>
			<div class="p-5">
				<div class="font-bold mb-3">Bananas Content</div>
			</div>
		</template>
		<template #oranges>
			<div class="p-5">
				<div class="font-bold text-red mb-3">Oranges Content</div>
			</div>
		</template>

	</TabsControl>

	<div class="font-bold mb-2">
		Object list (tabFieldName optional; defaults to first field)
	</div>
	<p class="text-sm mb-5">
		Here <code>tabFieldName="title"</code> uses each item's title as the tab label and slot name.
		Without it, the first field of the first object selects the field used for every item.
	</p>

	<TabsControl :tabList="radiationTabs" tabFieldName="title" class="mb-7" contentBorder :minHeight="100">

		<template #Alpha>
			<div class="p-5">
				<div class="font-bold mb-3">Alpha Content</div>
			</div>
		</template>
		<template #Beta>
			<div class="p-5">
				<div class="font-bold mb-3">Beta Content</div>
			</div>
		</template>
		<template #Gamma>
			<div class="p-5">
				<div class="font-bold text-red mb-3">Gamma Content</div>
			</div>
		</template>
	</TabsControl>

	<div class="font-bold mb-2">
		Object list (dynamic templates from description)
	</div>
	<p class="text-sm mb-5">
		This version uses the same titles for its tabs, but generates the named slots in a loop
		and displays each item's description.
	</p>

	<TabsControl :tabList="radiationTabs" tabFieldName="title" class="mb-7" contentBorder :minHeight="180">

		<template v-for="tab in radiationTabs" :key="tab.id" #[tab.title]>
			<div class="p-5">
				<div class="font-bold mb-2">{{ tab.title }}</div>
				<div>{{ tab.description }}</div>
			</div>
		</template>

	</TabsControl>

</template>