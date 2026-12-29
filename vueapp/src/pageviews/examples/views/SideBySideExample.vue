<script setup>

	const showCode = ref(false)
	const codeContent =
`<SideBySideControl id="examplePanels" :breakPoint="960"
	FirstTitle="Overview" SecondTitle="Details">
	<template #first>
		<div>First content area</div>
	</template>

	<template #second>
		<div>Second content area</div>
	</template>
</SideBySideControl>`

	const tabsOnlyCode =
`<SideBySideControl id="exampleTabsOnly" FirstTitle="Overview" SecondTitle="Details" tabsOnly>
	<template #first>Overview content</template>
	<template #second>Details content</template>
</SideBySideControl>`

</script>

<template>

	<PageTitleBox pageTitle="SideBySideControl Example" />

	<InfoBox>
		SideBySideControl shows its two content slots as tabs when its container is at or below
		the breakPoint, and side by side when it is wider. Resize the available space to try both layouts.
	</InfoBox>

	<HelpBox>
		<div class="mb-3">
			Place content in the <b>first</b> and <b>second</b> named slots. The
			<b>breakPoint</b> is measured in pixels against the control's container, not the
			browser window, and defaults to 768. Use a unique <b>id</b> for each instance.
			<b>FirstTitle</b> and <b>SecondTitle</b> set the tab labels and the headings above each
			panel in the side-by-side layout, without changing the slot names.
			Set <b>tabsOnly</b> to keep the tabbed layout at any width. Set <b>hideTitles</b> to
			hide the side-by-side headings while keeping the tab labels.
			The optional <b>right</b> slot appears at the right of the tabs or above the panels.
			Use <b>v-model:activeTab</b> with <b>First</b> or <b>Second</b> to control the selected tab.
		</div>
		<div>
			Both slots stay mounted when switching tabs or crossing the breakpoint, so their
			local state is preserved. Type in the fields below and resize the container to try it.
		</div>
	</HelpBox>

	<CodeBlock v-model="showCode" :codeContent title="SideBySideControl Markup" class="mb-7" />

	<SideBySideControl id="examplePanels" :breakPoint="960" 
		FirstTitle="Overview" SecondTitle="Details" class="mb-7">
		<template #first>
			<div class="font-bold mb-3">First content area</div>
			<p>
				This content is available in the Overview tab on narrow containers, and in the left
				panel on wider containers.
			</p>
			<input aria-label="Overview note" placeholder="Type a note" class="mt-4 w-full border border-gray-400 p-2" />
		</template>

		<template #second>
			<div class="font-bold mb-3">Second content area</div>
			<p>
				This content is available in the Details tab on narrow containers, and in the right
				panel on wider containers.
			</p>
			<input aria-label="Details note" placeholder="Type another note" class="mt-4 w-full border border-gray-400 p-2" />
		</template>
	</SideBySideControl>

	<CodeBlock :codeContent="tabsOnlyCode" title="Tabs-only Markup"  class="mb-7" />

	<SideBySideControl id="exampleTabsOnly" FirstTitle="Overview" SecondTitle="Details"
		tabsOnly class="mb-7">
		<template #first>Overview content</template>
		<template #second>Details content</template>
	</SideBySideControl>

</template>
