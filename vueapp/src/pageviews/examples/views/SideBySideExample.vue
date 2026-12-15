<script setup>

	const showCode = ref(false)
	const codeContent =
`<SideBySideControl id="examplePanels" :breakPoint="768">
	<template #first>
		<div>First content area</div>
	</template>

	<template #second>
		<div>Second content area</div>
	</template>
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
		</div>
		<div>
			Switching tabs or crossing the breakpoint unmounts content, so keep any state that
			must survive those changes in a parent component.
		</div>
	</HelpBox>

	<CodeBlock v-model="showCode" :codeContent title="SideBySideControl Markup" />

	<SideBySideControl class="mb-7">
		<template #first>
			<div class="font-bold mb-3">First content area</div>
			<p>
				This content is available in the first tab on narrow containers, and in the left
				panel on wider containers.
			</p>
		</template>

		<template #second>
			<div class="font-bold mb-3">Second content area</div>
			<p>
				This content is available in the second tab on narrow containers, and in the right
				panel on wider containers.
			</p>
		</template>
	</SideBySideControl>

</template>
