<script setup>

    const floater1 = ref(true)
    const floater2 = ref(true)
    const floater3 = ref(true)
    const floater4 = ref(true)
    const floater5 = ref(true)

</script>

<template>

    <PageTitleBox pageTitle="Floater Control">
    
        <BooleanButton v-model="floater1" class="pr-2"
            text="Floater 1" trueIcon="heroicons-solid:check" falseIcon="heroicons-solid:x" /> 

        <BooleanButton v-model="floater2" 
            text="Floater 2" trueIcon="heroicons-solid:check" falseIcon="heroicons-solid:x" /> 

        <BooleanButton v-model="floater3" class="pr-2"
            text="Floater 3" trueIcon="heroicons-solid:check" falseIcon="heroicons-solid:x" /> 

        <BooleanButton v-model="floater4" class="px-1" title="Floater 4"
            text="4" trueIcon="heroicons-solid:check" falseIcon="heroicons-solid:x" />     

        <BooleanButton v-model="floater5" class="px-1" title="Floater 5"
            text="5" trueIcon="heroicons-solid:check" falseIcon="heroicons-solid:x" />    
    
    </PageTitleBox>

    <InfoBox>
        FloaterControl renders a draggable, floating panel. Drag it by its header to move it
        around the page, and click the X to close it. Right-click on the header to reset its position. 
        Position two floaters over each other and click one to bring it to the front.
    </InfoBox>

    <HelpBox>
        <div class="mb-3">
            Each floater's <b>name</b> prop doubles as a storage key, so its x/y position is saved to
            localStorage and restored the next time it's shown - even after a page refresh. The
            <b>initialX</b>/<b>initialY</b> props only set the starting position the very first time,
            before any position has been saved, or when the position is reset. The <b>anchor</b> prop
            sets the corner those offsets are measured from: <code>top-left</code> (default),
            <code>top-right</code>, <code>bottom-left</code>, or <code>bottom-right</code>.
        </div>
        <div class="mb-3">
            By default, only the header starts a drag. Set <b>dragAnywhere</b> to allow dragging
            from anywhere in the floater.
        </div>
        <div>
            The <b>showXY</b> prop displays the live coordinates in
            the header, handy while debugging placement. The <b>keepInView</b> prop (backed by the
            <code>useKeepInView</code> composable) watches the window size and position, and snaps the
            floater back on screen - leaving a small margin visible - if it's ever dragged fully past a
            viewport edge, so it can never get lost off-screen or behind the scrollbar.
        </div>
    </HelpBox>

    <FloaterControl v-model="floater1" keepInView
        name="Floater1" title="Floater 1" 
        :initialX="340" :initialY="375"
        class="bg-white w-87.5 h-50">

        <div class="p-5 text-sm">
            This floater's position is saved to <b>localStorage</b>, so it reopens exactly where 
            you left it, even after refreshing the page. Right-click on the header to reset its position.
        </div>
    </FloaterControl>

    <FloaterControl v-model="floater2" 
        name="Floater2" title="Floater 2" keepInView
        :initialX="340" :initialY="600" 
        class="bg-white w-105 h-50">

        <div class="p-5 text-sm">
            Try dragging this panel fully off the edge of the window - <b>keepInView</b> will snap
            it back so part of it always stays visible, instead of leaving it lost off-screen.
        </div>

    </FloaterControl>
    
    <FloaterControl v-model="floater3" 
        name="Floater3" title="Floater 3"
        :initialX="340" :initialY="825" showXY
        class="bg-white w-75 h-50">

        <div class="p-5 text-sm">
            This floater has X/Y coordinates displayed in its header for easy reference while 
            positioning it on the page. It does not have the keepInView behavior.
        </div>

    </FloaterControl>

    <FloaterControl v-model="floater4" 
        name="Floater4" title="Floater 4" 
        :initialX="715" :initialY="377" showXY fixed keepInView
        class="bg-white w-75 h-50">

        <div class="p-5 text-sm">
            This floater has a 'fixed' position and relative to the page. Fixed 
            floaters always have 'keepInView' behavior enabled by default, so that
            it can never be dragged completely off-screen.
        </div>

    </FloaterControl>

    <FloaterControl v-model="floater5" 
        name="Floater5" title="Floater 5" anchor="top-right"
        :initialX="20" :initialY="70" showXY keepInView
        class="bg-white w-75 h-50">

        <div class="p-5 text-sm">
            This floater has a 'top-right' anchor, so it starts 20px from the right edge and 70px from the top.
        </div>

    </FloaterControl>
				
				
</template>