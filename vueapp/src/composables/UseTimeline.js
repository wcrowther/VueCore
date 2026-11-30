// Generic timeline / keyframe engine (Vue 3 port of the Tevents Vuex timeline + ControlBase/MultiControl mixins).
//
//   Acts       numbered steps over time                     { number, text }
//   Keyframes  a value for one track at one act             { id, track, act, value }
//   Tracks     named values (the old "controls") declared once with a default and optional tweening
//
// A track's value at the active act is the keyframe on that act, otherwise the most recent earlier keyframe
// (values "hold" until changed), otherwise the track default. Writing a track while on act N creates or
// updates the keyframe for N, so `useTrack()` refs can be used directly with v-model.
//
// Usage:
//   const tl   = useTimeline({ storageKey: 'my-timeline', tracks: { x: { default: 0, tween: true }, on: { default: false } } })
//   const x    = tl.useTrack('x')      // writable ref: reads the value at the active act, writes a keyframe
//   tl.goNext(); tl.play()

import { useIntervalFn } from '@vueuse/core'

const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

/**
 * @param {Object} options
 * @param {Record<string, { default: any, tween?: boolean }>} options.tracks  Track definitions. `tween` slides numeric values between acts.
 * @param {string} [options.storageKey]   localStorage key. Omit to keep the timeline in memory only.
 * @param {{ number: number, text?: string }[]} [options.acts]   Initial acts (default: a single act 1).
 * @param {{ track: string, act: number, value: any }[]} [options.keyframes]   Initial keyframes.
 * @param {number} [options.tweenMs=600]     Duration of a tween when the active act changes.
 * @param {number} [options.playDelayMs=2500] Delay between acts during playback.
 */
export function useTimeline({ tracks, storageKey, acts: seedActs, keyframes: seedKeyframes, tweenMs = 600, playDelayMs = 2500 })
{
	const seed = () => ({
		acts: structuredClone(seedActs ?? [{ number: 1, text: '' }]),
		keyframes: (seedKeyframes ?? []).map((k, i) => ({ id: i + 1, ...structuredClone(k) })),
		activeAct: (seedActs?.[0]?.number) ?? 1
	})

	// State ------------------------------------------------------------------

	const initial = seed()
	const store = storageKey
		? useLocalStorage(storageKey, initial, { mergeDefaults: false })
		: ref(initial)

	const acts 			= computed(() => [...store.value.acts].sort((a, b) => a.number - b.number))
	const keyframes 	= computed(() => store.value.keyframes)
	const activeAct 	= computed({
		get: () => store.value.activeAct,
		set: (n) => { store.value.activeAct = n }
	})

	// Keyframes grouped per track and sorted by act: lookups are cheap and recomputed only when keyframes change
	const byTrack = computed(() =>
	{
		const map = new Map()
		for (const k of store.value.keyframes)
		{
			if (!map.has(k.track)) map.set(k.track, [])
			map.get(k.track).push(k)
		}
		map.forEach(list => list.sort((a, b) => a.act - b.act))
		return map
	})

	// Change notifications: the hook for future persistence / SignalR broadcast
	const listeners = new Set()
	const onChange 	= (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
	const emit 		= (change) => listeners.forEach(fn => fn(change))

	// Getters ------------------------------------------------------------------

	const activeIndex 	= computed(() => acts.value.findIndex(a => a.number === activeAct.value))
	const activeActItem = computed(() => acts.value[activeIndex.value] ?? null)
	const isFirst 		= computed(() => activeIndex.value <= 0)
	const isLast 		= computed(() => activeIndex.value >= acts.value.length - 1)
	const maxActNumber 	= computed(() => acts.value.reduce((max, a) => Math.max(max, a.number), 0))

	function assertTrack(track)
	{
		if (!(track in tracks)) throw new Error(`Timeline track '${track}' is not defined.`)
	}

	// Value of a track at any act. keyFrameAct is the act of the keyframe the value came from (0 = track default).
	function valueAt(track, actNumber = activeAct.value)
	{
		assertTrack(track)

		const list = byTrack.value.get(track) ?? []
		let found = null

		for (const k of list)
		{
			if (k.act > actNumber) break
			found = k
		}

		return found
			? { value: found.value, keyFrameAct: found.act, keyFrameId: found.id, isKeyFrame: found.act === actNumber }
			: { value: tracks[track].default, keyFrameAct: 0, keyFrameId: 0, isKeyFrame: false }
	}

	const isKeyFrame = (track, actNumber = activeAct.value) => valueAt(track, actNumber).isKeyFrame

	// Keyframe actions ------------------------------------------------------------------

	function setKeyframe(track, value, actNumber = activeAct.value)
	{
		assertTrack(track)

		const existing = store.value.keyframes.find(k => k.track === track && k.act === actNumber)

		if (existing)
			existing.value = value
		else
			store.value.keyframes.push({ id: nextId(), track, act: actNumber, value })

		emit({ type: 'setKeyframe', track, act: actNumber, value })
	}

	function deleteKeyframe(track, actNumber = activeAct.value)
	{
		const index = store.value.keyframes.findIndex(k => k.track === track && k.act === actNumber)
		if (index === -1) return false

		store.value.keyframes.splice(index, 1)
		emit({ type: 'deleteKeyframe', track, act: actNumber })
		return true
	}

	const nextId = () => store.value.keyframes.reduce((max, k) => Math.max(max, k.id), 0) + 1

	// Act actions ------------------------------------------------------------------

	function addAct(text = '')
	{
		const act = { number: maxActNumber.value + 1, text }
		store.value.acts.push(act)
		activeAct.value = act.number
		emit({ type: 'addAct', act })
		return act
	}

	function setActText(text, actNumber = activeAct.value)
	{
		const act = store.value.acts.find(a => a.number === actNumber)
		if (!act) return
		act.text = text
		emit({ type: 'setActText', act: actNumber, text })
	}

	// The last remaining act cannot be deleted. Its keyframes are removed with it.
	function deleteAct(actNumber = activeAct.value)
	{
		if (store.value.acts.length <= 1) return false

		const index = acts.value.findIndex(a => a.number === actNumber)
		if (index === -1) return false

		const neighbour = acts.value[index - 1] ?? acts.value[index + 1]

		store.value.acts = store.value.acts.filter(a => a.number !== actNumber)
		store.value.keyframes = store.value.keyframes.filter(k => k.act !== actNumber)
		if (activeAct.value === actNumber) activeAct.value = neighbour.number

		emit({ type: 'deleteAct', act: actNumber })
		return true
	}

	// Navigation ------------------------------------------------------------------

	function goToAct(actNumber)
	{
		if (acts.value.some(a => a.number === actNumber)) activeAct.value = actNumber
	}

	const goFirst 	= () => goToAct(acts.value[0]?.number)
	const goLast 	= () => goToAct(acts.value[acts.value.length - 1]?.number)
	const goNext 	= () => { if (!isLast.value) goToAct(acts.value[activeIndex.value + 1].number) }
	const goPrev 	= () => { if (!isFirst.value) goToAct(acts.value[activeIndex.value - 1].number) }

	// Playback ------------------------------------------------------------------

	const { isActive: playing, pause: stop, resume } = useIntervalFn(() =>
	{
		if (isLast.value) stop()
		else goNext()
	}, playDelayMs, { immediate: false })

	function play()
	{
		if (isLast.value) goFirst()
		resume()
	}

	const togglePlay = () => playing.value ? stop() : play()

	function reset()
	{
		stop()
		Object.assign(store.value, seed())
		emit({ type: 'reset' })
	}

	// Applies a change received from elsewhere (e.g. SignalR) without re-emitting it
	function applyChange(change)
	{
		const saved = new Set(listeners)
		listeners.clear()
		try
		{
			switch (change.type)
			{
				case 'setKeyframe': 	setKeyframe(change.track, change.value, change.act); break
				case 'deleteKeyframe': 	deleteKeyframe(change.track, change.act); break
				case 'addAct': 			if (!store.value.acts.some(a => a.number === change.act.number)) store.value.acts.push(change.act); break
				case 'setActText': 		setActText(change.text, change.act); break
				case 'deleteAct': 		deleteAct(change.act); break
				case 'reset': 			reset(); break
			}
		}
		finally { saved.forEach(fn => listeners.add(fn)) }
	}

	// Tracks ------------------------------------------------------------------

	const trackRefs = new Map()

	// Returns a writable ref for the track: reads give the value at the active act (tweened for numeric
	// tween tracks), writes snap to the new value and create/update the keyframe on the active act.
	function useTrack(track)
	{
		assertTrack(track)
		if (trackRefs.has(track)) return trackRefs.get(track)

		const target = computed(() => valueAt(track).value)
		let result

		if (!tracks[track].tween)
		{
			result = computed({ get: () => target.value, set: (v) => setKeyframe(track, v) })
		}
		else
		{
			const shown = ref(target.value)
			let frame = 0

			const cancel = () => { if (frame) cancelAnimationFrame(frame); frame = 0 }

			function animateTo(to)
			{
				cancel()
				const from = shown.value

				if (typeof from !== 'number' || typeof to !== 'number' || tweenMs <= 0)
				{
					shown.value = to
					return
				}

				const startedAt = performance.now()
				const step = (now) =>
				{
					const t = Math.min(1, (now - startedAt) / tweenMs)
					shown.value = from + (to - from) * easeInOut(t)
					frame = t < 1 ? requestAnimationFrame(step) : 0
				}
				frame = requestAnimationFrame(step)
			}

			// Edits snap first, so by the time the target changes it already equals what is shown
			watch(target, (to) => { if (to !== shown.value) animateTo(to) }, { flush: 'sync' })
			onScopeDispose(cancel)

			result = computed({
				get: () => shown.value,
				set: (v) => { cancel(); shown.value = v; setKeyframe(track, v) }
			})
		}

		trackRefs.set(track, result)
		return result
	}

	return {
		// state
		acts, keyframes, activeAct, activeActItem, activeIndex, isFirst, isLast, playing, trackNames: Object.keys(tracks),
		// track access
		useTrack, valueAt, isKeyFrame, setKeyframe, deleteKeyframe,
		// acts
		addAct, deleteAct, setActText,
		// navigation / playback
		goToAct, goFirst, goLast, goNext, goPrev, play, stop, togglePlay,
		// misc
		reset, onChange, applyChange
	}
}
