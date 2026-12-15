<script setup>

	const showCode = ref(false)
	const codeContent =
`<SideBySideControl id="examplePanels" :breakPoint="768"
	FirstName="Overview" SecondName="Details">
	<template #first>
		<div>First content area</div>
	</template>

	<template #second>
		<div>Second content area</div>
	</template>
</SideBySideControl>`

	const tabsOnlyCode =
`<SideBySideControl id="exampleTabsOnly" FirstName="Overview" SecondName="Details" tabsOnly>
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
			<b>FirstName</b> and <b>SecondName</b> set the tab labels without changing the slot names.
			Set <b>tabsOnly</b> to keep the tabbed layout at any width.
		</div>
		<div>
			Both slots stay mounted when switching tabs or crossing the breakpoint, so their
			local state is preserved. Type in the fields below and resize the container to try it.
		</div>
	</HelpBox>

	<CodeBlock v-model="showCode" :codeContent title="SideBySideControl Markup" />

	<SideBySideControl id="examplePanels" FirstName="Overview" SecondName="Details" class="mb-7">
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

	<div class="font-bold mb-3">Tabs at every width</div>
	<CodeBlock :codeContent="tabsOnlyCode" title="Tabs-only Markup" />
	<SideBySideControl id="exampleTabsOnly" FirstName="Overview" SecondName="Details"
		tabsOnly class="mb-7">
		<template #first>Overview content</template>
		<template #second>Details content</template>
	</SideBySideControl>

</template>
