<template>

	<PageTitleBox pageTitle="SideBySideControl Example" />

	<InfoBox>
		SideBySideControl shows its two content slots as tabs when its container is at or below
		the breakPoint, and side by side when it is wider. Resize the available space to try both layouts.
	</InfoBox>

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
