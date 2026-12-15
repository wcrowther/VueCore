<script setup>

    import { StorageSerializers, useDraggable, useResizeObserver, useWindowSize } from '@vueuse/core'
    import { useKeepInView }    from '@/composables/UseKeepInView'

    defineOptions({ inheritAttrs: false })

    const appStore          = useAppStore()
    const { activeFloater } = storeToRefs(appStore)

    const props = defineProps(
    {
        name:           { type: String,  required: true },
        title:          { type: String,  default: null },
        initialX:       { type: Number,  default: 0 },
        initialY:       { type: Number,  default: 0 },
        anchor:         { type: String,  default: 'top-left', validator:
                            oneOfValidator(['top-left', 'top-right', 'bottom-left', 'bottom-right'], 'FloaterControl.anchor', true) },
        fixed:          { type: Boolean, default: false },
        showXY:         { type: Boolean, default: false }, // Show the floater's x and y coordinates in the header
        keepInView:     { type: Boolean, default: false }, // Keep the floater within the viewport
        dragAnywhere:   { type: Boolean, default: false }, // Allow dragging from anywhere in the floater, not just the header
    })

    const showFloater   = defineModel({ type: Boolean, default: false })
    const x             = useLocalStorage(`${props.name}_x`, props.anchor.endsWith('right') ? null : props.initialX,
                            { serializer: StorageSerializers.number })
    const y             = useLocalStorage(`${props.name}_y`, props.anchor.startsWith('bottom') ? null : props.initialY,
                            { serializer: StorageSerializers.number })
    const floater       = ref(null)
    const header        = ref(null)
    const style         = computed(() => ({
        [x.value === null ? 'right' : 'left']: `${x.value ?? props.initialX}px`,
        [y.value === null ? 'bottom' : 'top']: `${y.value ?? props.initialY}px`,
    }))
    const anchorShortcut = computed(() => props.anchor.split('-').map(part => part[0]).join(''))
    const { width: viewportWidth, height: viewportHeight } = useWindowSize({ includeScrollbar: false })

    watch([viewportWidth, viewportHeight], ([width, height], [previousWidth, previousHeight]) =>
    {
        if (x.value !== null && props.anchor.endsWith('right') && Number.isFinite(previousWidth))
            x.value += width - previousWidth
        if (y.value !== null && props.anchor.startsWith('bottom') && Number.isFinite(previousHeight))
            y.value += height - previousHeight
    }, { flush: 'sync' })

    let previousSize = null
    useResizeObserver(floater, entries =>
    {
        const { width, height } = entries[0].target.getBoundingClientRect()
        if (previousSize)
        {
            if (x.value !== null && props.anchor.endsWith('right'))
                x.value += previousSize.width - width
            if (y.value !== null && props.anchor.startsWith('bottom'))
                y.value += previousSize.height - height
        }
        previousSize = { width, height }
    })

    watchPostEffect(() =>
    {
        if (!floater.value || (x.value !== null && y.value !== null)) return

        const rect = floater.value.getBoundingClientRect()
        if (x.value === null) x.value = rect.left + (props.fixed ? 0 : window.scrollX)
        if (y.value === null) y.value = rect.top + (props.fixed ? 0 : window.scrollY)
    })

    let lastClientX = 0
    let lastClientY = 0

    useDraggable(floater, 
    {
        handle: computed(() => props.dragAnywhere ? floater.value : header.value),
        onStart: (_pos, e) => { lastClientX = e.clientX; lastClientY = e.clientY },
        onMove:  (_pos, e) => 
        {
            x.value += e.clientX - lastClientX
            y.value += e.clientY - lastClientY
            lastClientX = e.clientX
            lastClientY = e.clientY
        },
    })

    const keepInView    = computed(() => (props.fixed || props.keepInView) && x.value !== null && y.value !== null)
    const bringToFront  = () => activeFloater.value = props.name 
    const resetPosition = () =>
    {
        x.value = props.anchor.endsWith('right') ? null : props.initialX
        y.value = props.anchor.startsWith('bottom') ? null : props.initialY
    }

    useKeepInView({ el: floater, x, y, enabled: keepInView, fixed: toRef(props, 'fixed') })
 
</script>

<template>

    <Teleport v-if="showFloater" to="#modals" >

        <div :id="props.name" ref="floater" v-bind="$attrs" 
            :style="style" @mousedown="bringToFront"
            :class="[props.fixed ? 'fixed' : 'absolute', 'w-50 drop-shadow-xl border select-none',
                activeFloater === props.name ? 'z-2000' : 'z-1000']">

            <div ref="header">
                <slot name="header">
                    <div class="flex justify-between items-center
                        p-2 bg-color-blue text-white font-bold select-none"
                        @contextmenu.prevent="resetPosition"
                        title="Right-click to reset position">

                        <span>{{ title || 'Title' }}</span>

                        <span v-if="showXY"
                            class="text-color-mid-blue">
                            <span class="mr-2">x: {{(x ?? initialX).toFixed(0)}}</span>
                            <span>y: {{(y ?? initialY).toFixed(0)}}</span>
                            <span v-if="anchor !== 'top-left'" class="ml-2">{{anchorShortcut}}</span>
                        </span>

                        <div class="size-4 bg-white hover:bg-color-light-blue rounded-full flex-center"
                            @click="showFloater = false">
                            <IconSymbol width="12px" class="text-color-dark-gray" icon="heroicons-solid:x" />
                        </div>
                    </div>
                </slot>
            </div>

            <slot></slot>

        </div>

    </Teleport>

</template>


<!-- Usage: 
    The anchor determines which viewport corner retains its offset when resized.
    With showXY, non-default anchors are shown as tr, bl, or br.

    <FloaterControl v-model="showFloaterTwo" name="FloaterTwo" title="Floater Two" keepInView fixed
        class="bg-white w-[400px] h-[300px] p-5">
        Some floating content here.
    </FloaterControl>
-->

<!-- Could add this in markup above under <slot></slot> if needed to display position info:

    <div class="px-2 flex">
        <span class="w-1/2">x: {{x.toFixed(2)}}</span>
        <span class="w-1/2">y: {{y.toFixed(2)}}</span>
    </div>
-->

    

