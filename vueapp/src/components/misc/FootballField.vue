<script setup>

	// Field coordinates: x = 0..120 along the length (0-10 left end zone, 10-110 field, 110-120 right end zone), y = 0..53.3 across
	const props = defineProps({
		orientation 		: { type: String, default: 'horizontal' },	// 'horizontal' | 'vertical'
		visibleYards 		: { type: Number, default: 40 },			// vertical only: how much of the field length is shown
		lineOfScrimmage 	: { type: Number, default: null },
		lineOfGain 			: { type: Number, default: null },
		centerGraphic 		: { type: String, default: '' },
		leftEndzoneGraphic 	: { type: String, default: '' },
		rightEndzoneGraphic : { type: String, default: '' },
	})

	const position 	= defineModel('position', { type: Number, default: 50 })		// yard 0-100 (nearest yard)
	const direction = defineModel('direction', { type: Boolean, default: true })	// false = left, true = right

	const LENGTH = 120
	const WIDTH  = 53.3
	const EZ 	 = 10

	const svgRef 	= useTemplateRef('svgRef')
	const dragging 	= ref(false)
	const vertical 	= computed(() => props.orientation === 'vertical')

	const clampYard = (y) => Math.max(0, Math.min(100, Math.round(y)))
	const toX 		= (yard) => yard + EZ

	// Only used in vertical mode: window of field length centered on the ball
	const visible 	= computed(() => Math.min(LENGTH, Math.max(20, props.visibleYards)))
	const windowStart = computed(() => Math.max(0, Math.min(LENGTH - visible.value, toX(position.value) - visible.value / 2)))

	const viewBox = computed(() => vertical.value
		? `0 ${windowStart.value} ${WIDTH} ${visible.value}`
		: `0 0 ${LENGTH} ${WIDTH}`)

	// Maps field coords into the screen: vertical rotates the field so x runs top-to-bottom
	const fieldTransform = computed(() => vertical.value ? `translate(${WIDTH} 0) rotate(90)` : '')
	const textRotate = (cx, cy) => vertical.value ? `rotate(-90 ${cx} ${cy})` : ''

	const yardLines = Array.from({ length: 21 }, (_, i) => i * 5)	// 0..100 every 5 yards
	const hashYards = Array.from({ length: 101 }, (_, i) => i).filter(i => i % 5 !== 0)
	const numbers 	= [10, 20, 30, 40, 50, 60, 70, 80, 90].map(y => ({ yard: y, label: y <= 50 ? y : 100 - y }))

	const leftImg 	= computed(() => props.leftEndzoneGraphic || props.rightEndzoneGraphic)
	const rightImg 	= computed(() => props.rightEndzoneGraphic || props.leftEndzoneGraphic)

	function pointerToYard(e)
	{
		const rect = svgRef.value.getBoundingClientRect()
		const [, vy, , vh] = viewBox.value.split(' ').map(Number)
		const x = vertical.value
			? vy + ((e.clientY - rect.top) / rect.height) * vh
			: ((e.clientX - rect.left) / rect.width) * LENGTH
		return clampYard(x - EZ)
	}

	function startDrag(e)
	{
		if (e.button !== undefined && e.button !== 0) return
		dragging.value = true
		svgRef.value.setPointerCapture(e.pointerId)
		position.value = pointerToYard(e)
	}

	function onMove(e)
	{
		if (dragging.value) position.value = pointerToYard(e)
	}

	function endDrag(e)
	{
		dragging.value = false
		svgRef.value?.releasePointerCapture?.(e.pointerId)
	}

	const toggleDirection = () => { direction.value = !direction.value }

</script>

<template>

	<svg ref="svgRef" :viewBox="viewBox" class="block w-full h-auto select-none touch-none"
		:class="vertical ? 'max-w-sm mx-auto' : ''"
		preserveAspectRatio="xMidYMid meet"
		@pointermove="onMove" @pointerup="endDrag" @pointercancel="endDrag">

		<g :transform="fieldTransform">

			<!-- turf -->
			<rect x="0" y="0" :width="LENGTH" :height="WIDTH" fill="#2f7d32" />
			<template v-for="i in 20" :key="'stripe' + i">
				<rect v-if="i % 2 === 0" :x="EZ + (i - 1) * 5" y="0" width="5" :height="WIDTH" fill="#2b742e" />
			</template>

			<!-- end zones -->
			<rect x="0" y="0" :width="EZ" :height="WIDTH" fill="#1d4f91" />
			<rect :x="LENGTH - EZ" y="0" :width="EZ" :height="WIDTH" fill="#a32020" />

			<!-- end zone graphics (single graphic is reused rotated 180 degrees for the other end) -->
			<template v-if="leftImg">
				<image :href="leftImg" :x="EZ / 2 - 4.5" :y="WIDTH / 2 - 20" width="9" height="40"
					preserveAspectRatio="xMidYMid meet" :transform="`rotate(-90 ${EZ / 2} ${WIDTH / 2})`" />
			</template>
			<text v-else :x="EZ / 2" :y="WIDTH / 2" fill="#fff" font-size="4" font-weight="bold" letter-spacing="0.6"
				text-anchor="middle" dominant-baseline="central" :transform="`rotate(-90 ${EZ / 2} ${WIDTH / 2})`">END ZONE</text>

			<template v-if="rightImg">
				<image :href="rightImg" :x="LENGTH - EZ / 2 - 4.5" :y="WIDTH / 2 - 20" width="9" height="40"
					preserveAspectRatio="xMidYMid meet"
					:transform="`rotate(90 ${LENGTH - EZ / 2} ${WIDTH / 2})${props.rightEndzoneGraphic ? '' : ''}`" />
			</template>
			<text v-else :x="LENGTH - EZ / 2" :y="WIDTH / 2" fill="#fff" font-size="4" font-weight="bold" letter-spacing="0.6"
				text-anchor="middle" dominant-baseline="central" :transform="`rotate(90 ${LENGTH - EZ / 2} ${WIDTH / 2})`">END ZONE</text>

			<!-- center graphic -->
			<image v-if="centerGraphic" :href="centerGraphic" :x="LENGTH / 2 - 8" :y="WIDTH / 2 - 8" width="16" height="16"
				preserveAspectRatio="xMidYMid meet" opacity="0.85"
				:transform="vertical ? `rotate(-90 ${LENGTH / 2} ${WIDTH / 2})` : ''" />

			<!-- yard lines -->
			<line v-for="y in yardLines" :key="'yl' + y" :x1="toX(y)" y1="0" :x2="toX(y)" :y2="WIDTH"
				stroke="#fff" :stroke-width="y === 0 || y === 100 ? 0.5 : 0.25" />

			<!-- hash marks every yard -->
			<template v-for="y in hashYards" :key="'h' + y">
				<line :x1="toX(y)" y1="0" :x2="toX(y)" y2="1" stroke="#fff" stroke-width="0.15" />
				<line :x1="toX(y)" :y1="WIDTH - 1" :x2="toX(y)" :y2="WIDTH" stroke="#fff" stroke-width="0.15" />
				<line :x1="toX(y)" :y1="WIDTH / 2 - 11.2" :x2="toX(y)" :y2="WIDTH / 2 - 10.2" stroke="#fff" stroke-width="0.15" />
				<line :x1="toX(y)" :y1="WIDTH / 2 + 10.2" :x2="toX(y)" :y2="WIDTH / 2 + 11.2" stroke="#fff" stroke-width="0.15" />
			</template>

			<!-- yard numbers (top set reads from the near sideline, bottom set upside down) -->
			<template v-for="n in numbers" :key="'n' + n.yard">
				<text :x="toX(n.yard)" :y="WIDTH - 5" fill="#fff" font-size="3.2" font-weight="bold" text-anchor="middle"
					dominant-baseline="central" :transform="textRotate(toX(n.yard), WIDTH - 5)">{{ n.label }}</text>
				<text :x="toX(n.yard)" y="5" fill="#fff" font-size="3.2" font-weight="bold" text-anchor="middle"
					dominant-baseline="central" :transform="`rotate(${vertical ? 90 : 180} ${toX(n.yard)} 5)`">{{ n.label }}</text>
			</template>

			<!-- line of scrimmage / line to gain -->
			<line v-if="lineOfScrimmage !== null" :x1="toX(lineOfScrimmage)" y1="0" :x2="toX(lineOfScrimmage)" :y2="WIDTH"
				stroke="#2196f3" stroke-width="0.6" />
			<line v-if="lineOfGain !== null" :x1="toX(lineOfGain)" y1="0" :x2="toX(lineOfGain)" :y2="WIDTH"
				stroke="#ffd600" stroke-width="0.6" />

			<!-- draggable ball: right click flips direction -->
			<g :transform="`translate(${toX(position)} ${WIDTH / 2})`" class="cursor-grab"
				:class="{ 'cursor-grabbing': dragging }"
				@pointerdown.prevent="startDrag" @contextmenu.prevent="toggleDirection">
				<circle r="3.5" fill="rgba(255,255,255,0.01)" />
				<g :transform="vertical ? 'rotate(-90)' : ''">
					<text :transform="direction ? '' : 'scale(-1 1)'" font-size="5" text-anchor="middle"
						dominant-baseline="central">🏈</text>
					<path :d="direction ? 'M2.5 -3.8 L5.5 -3.8 M4.3 -4.8 L5.5 -3.8 L4.3 -2.8'
						: 'M-2.5 -3.8 L-5.5 -3.8 M-4.3 -4.8 L-5.5 -3.8 L-4.3 -2.8'"
						stroke="#fff" stroke-width="0.4" fill="none" stroke-linecap="round" />
				</g>
			</g>

		</g>

	</svg>

</template>

<!-- Usage:

	<FootballField v-model:position="pos" v-model:direction="right" :lineOfScrimmage="40" :lineOfGain="50"
		orientation="horizontal" centerGraphic="/images/logo.png" leftEndzoneGraphic="/images/team.png" />
-->
