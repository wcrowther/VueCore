<script setup>

	// Field coordinates: x = 0..120 along the length (0-10 left end zone, 10-110 field, 110-120 right end zone), y = 0..53.3 across
	const setupDefaults = {
		orientation 		: 'horizontal',	// 'horizontal' | 'vertical'
		visibleYards 		: 40,			// vertical only: how much of the field length is shown
		lineWidth 			: 0.6,			// width of the ball, scrimmage and gain lines (field units)
		centerGraphic 		: '',
		leftEndzoneGraphic 	: '',
		rightEndzoneGraphic : '',
	}

	const infoDefaults = {
		ballPosition 	: 50,		// yard 0-100 (nearest yard)
		ballDirection 	: true,		// false = left, true = right
		lineOfScrimmage : null,		// yard 0-100, hidden if null
		lineOfGain 		: null,		// yard 0-100, hidden if null
	}

	const props = defineProps({
		gameSetup : { type: Object, default: () => ({}) },	// partial overrides of setupDefaults
	})

	const gameInfo = defineModel('gameInfo', { type: Object, default: () => ({}) })	// partial overrides of infoDefaults

	const setup = computed(() => ({ ...setupDefaults, ...props.gameSetup }))
	const info 	= computed(() => ({ ...infoDefaults, ...gameInfo.value }))

	const infoField = (key) => computed({
		get: () => info.value[key],
		set: (v) => { gameInfo.value = { ...info.value, [key]: v } }
	})

	const ballPosition 		= infoField('ballPosition')
	const ballDirection 	= infoField('ballDirection')
	const lineOfScrimmage 	= infoField('lineOfScrimmage')
	const lineOfGain 		= infoField('lineOfGain')

	const centerGraphic 		= computed(() => setup.value.centerGraphic)
	const leftEndzoneGraphic 	= computed(() => setup.value.leftEndzoneGraphic)
	const rightEndzoneGraphic 	= computed(() => setup.value.rightEndzoneGraphic)
	const lw 					= computed(() => setup.value.lineWidth)

	const LENGTH = 120
	const WIDTH  = 53.3
	const EZ 	 = 10

	// Gap between yard-number digits. text-anchor includes the trailing gap, so dx of half of it re-centers the text.
	const NUM_SPACING = 1.2

	const svgRef 	= useTemplateRef('svgRef')
	const vertical 	= computed(() => setup.value.orientation === 'vertical')

	const clampYard = (y) => Math.max(0, Math.min(100, Math.round(y)))
	const toX 		= (yard) => yard + EZ

	// Only used in vertical mode: window of field length centered on the ball.
	// The window is frozen while dragging so the pointer-to-yard mapping stays stable.
	const frozenStart = ref(null)
	const visible 	= computed(() => Math.min(LENGTH, Math.max(20, setup.value.visibleYards)))
	const followBall 	= computed(() => Math.max(0, Math.min(LENGTH - visible.value, toX(ballPosition.value) - visible.value / 2)))
	const windowStart 	= computed(() => frozenStart.value ?? followBall.value)

	const viewBox = computed(() => vertical.value
		? `0 ${windowStart.value} ${WIDTH} ${visible.value}`
		: `0 0 ${LENGTH} ${WIDTH}`)

	// Maps field coords into the screen: vertical rotates the field so x runs top-to-bottom
	const fieldTransform = computed(() => vertical.value ? `translate(${WIDTH} 0) rotate(90)` : '')
	const textRotate = (cx, cy) => vertical.value ? `rotate(-90 ${cx} ${cy})` : ''

	const yardLines = Array.from({ length: 21 }, (_, i) => i * 5)	// 0..100 every 5 yards
	const hashYards = Array.from({ length: 101 }, (_, i) => i).filter(i => i % 5 !== 0)
	const numbers 	= [10, 20, 30, 40, 50, 60, 70, 80, 90].map(y => ({ yard: y, label: y <= 50 ? y : 100 - y }))

	const leftImg 	= 	computed(() => leftEndzoneGraphic.value || rightEndzoneGraphic.value)
		const rightImg 	= computed(() => rightEndzoneGraphic.value || leftEndzoneGraphic.value)

	function pointerToYard(e)
	{
		const rect = svgRef.value.getBoundingClientRect()
		const [, vy, , vh] = viewBox.value.split(' ').map(Number)
		const x = vertical.value
			? vy + ((e.clientY - rect.top) / rect.height) * vh
			: ((e.clientX - rect.left) / rect.width) * LENGTH
		return clampYard(x - EZ)
	}

	const freeze 	= () => { frozenStart.value = followBall.value }
	const unfreeze 	= () => { frozenStart.value = null }

	const ball 		= useDraggable({ onDrag: (e) => ballPosition.value = pointerToYard(e), onStart: freeze, onEnd: unfreeze })
	const scrimmage = useDraggable({ onDrag: (e) => lineOfScrimmage.value = pointerToYard(e), onStart: freeze, onEnd: unfreeze })
	const gain 		= useDraggable({ onDrag: (e) => lineOfGain.value = pointerToYard(e), onStart: freeze, onEnd: unfreeze })

	const toggleDirection = () => { ballDirection.value = !ballDirection.value }

</script>

<template>

	<svg ref="svgRef" :viewBox="viewBox" class="block w-full h-auto select-none touch-none"
		:class="vertical ? 'max-w-sm mx-auto' : ''"
		preserveAspectRatio="xMidYMid meet">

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
					:transform="`rotate(90 ${LENGTH - EZ / 2} ${WIDTH / 2})`" />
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
				<text :x="toX(n.yard)" :y="WIDTH - 5" fill="#fff" font-size="3.2" font-weight="bold" text-anchor="middle" :letter-spacing="NUM_SPACING" :dx="NUM_SPACING / 2"
					dominant-baseline="central" :transform="textRotate(toX(n.yard), WIDTH - 5)">{{ n.label }}</text>
				<text :x="toX(n.yard)" y="5" fill="#fff" font-size="3.2" font-weight="bold" text-anchor="middle" :letter-spacing="NUM_SPACING" :dx="NUM_SPACING / 2"
					dominant-baseline="central" :transform="`rotate(${vertical ? 90 : 180} ${toX(n.yard)} 5)`">{{ n.label }}</text>
			</template>

			<!-- line of scrimmage / line to gain: wide transparent stroke is the drag target -->
			<g v-if="lineOfScrimmage !== null" opacity="0.6" :class="vertical ? 'cursor-row-resize' : 'cursor-col-resize'"
				@pointerdown.prevent="scrimmage.start">
				<line :x1="toX(lineOfScrimmage)" y1="0" :x2="toX(lineOfScrimmage)" :y2="WIDTH" stroke="#2196f3" :stroke-width="lw" />
				<rect :x="toX(lineOfScrimmage) - 0.9" y="0" width="1.8" height="2.4" fill="#2196f3" />
				<line :x1="toX(lineOfScrimmage)" y1="0" :x2="toX(lineOfScrimmage)" :y2="WIDTH" stroke="transparent" stroke-width="3" />
			</g>
			<g v-if="lineOfGain !== null" opacity="0.6" :class="vertical ? 'cursor-row-resize' : 'cursor-col-resize'"
				@pointerdown.prevent="gain.start">
				<line :x1="toX(lineOfGain)" y1="0" :x2="toX(lineOfGain)" :y2="WIDTH" stroke="#ffd600" :stroke-width="lw" />
				<rect :x="toX(lineOfGain) - 0.9" :y="WIDTH - 2.4" width="1.8" height="2.4" fill="#ffd600" />
				<line :x1="toX(lineOfGain)" y1="0" :x2="toX(lineOfGain)" :y2="WIDTH" stroke="transparent" stroke-width="3" />
			</g>

			<!-- ball position line (drawn under the ball and pointer) -->
			<line :x1="toX(ballPosition)" y1="0" :x2="toX(ballPosition)" :y2="WIDTH" stroke="#9e9e9e" :stroke-width="lw" opacity="0.6" pointer-events="none" />

			<!-- draggable ball: right click flips direction -->
			<g :transform="`translate(${toX(ballPosition)} ${WIDTH / 2})`" class="cursor-grab"
				:class="{ 'cursor-grabbing': ball.dragging.value }"
				@pointerdown.prevent="ball.start" @contextmenu.prevent="toggleDirection">
				<circle r="3.5" fill="rgba(255,255,255,0.01)" />
				<g :transform="vertical ? 'rotate(-90)' : ''">
					<text :transform="ballDirection ? 'rotate(45)' : 'scale(-1 1) rotate(45)'" font-size="5" text-anchor="middle"
						dominant-baseline="central">🏈</text>
				</g>
				<!-- direction pointer: sits beside the ball line (offset by half the line width), top edge touching the bottom of the football -->
				<polygon :points="ballDirection ? `${lw / 2},2.5 ${lw / 2},4.5 ${lw / 2 + 2.5},3.5` : `${-lw / 2},2.5 ${-lw / 2},4.5 ${-lw / 2 - 2.5},3.5`"
					fill="#9e9e9e" opacity="0.6" />
			</g>

		</g>

	</svg>

</template>

<!-- Usage:

	<FootballField v-model:gameInfo="info" :gameSetup="setup" />

	info  = { ballPosition: 25, ballDirection: true, lineOfScrimmage: 25, lineOfGain: 35 }
	setup = { orientation: 'horizontal', visibleYards: 40, centerGraphic: '/images/logo.png', leftEndzoneGraphic: '/images/team.png' }
-->
