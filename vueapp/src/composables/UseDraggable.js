// Makes any element draggable using pointer capture (mouse, touch and pen).
// Bind `start` to the element's @pointerdown; `onDrag` is called with the pointer event
// on the initial press and on every move, so the caller decides how to map it to a value.
// Only the primary button starts a drag, so right click remains free (e.g. @contextmenu).

/**
 * @param {Object} options
 * @param {(e: PointerEvent) => void} options.onDrag   Called on press and on each pointer move.
 * @param {() => void} [options.onStart]               Called once when a drag begins.
 * @param {() => void} [options.onEnd]                 Called once when a drag ends.
 * @returns {{ dragging: import('vue').Ref<boolean>, start: (e: PointerEvent) => void }}
 */
export function useDraggable({ onDrag, onStart, onEnd })
{
	const dragging = ref(false)

	function start(e)
	{
		if (e.button !== undefined && e.button !== 0) return

		const el = e.currentTarget
		el.setPointerCapture(e.pointerId)
		dragging.value = true
		onStart?.()
		onDrag(e)

		const stop = (ev) =>
		{
			el.removeEventListener('pointermove', onDrag)
			el.removeEventListener('pointerup', stop)
			el.removeEventListener('pointercancel', stop)
			el.releasePointerCapture?.(ev.pointerId)
			dragging.value = false
			onEnd?.()
		}

		el.addEventListener('pointermove', onDrag)
		el.addEventListener('pointerup', stop)
		el.addEventListener('pointercancel', stop)
	}

	return { dragging, start }
}
