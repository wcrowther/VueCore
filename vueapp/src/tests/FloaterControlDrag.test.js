import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as Vue from 'vue'
import { compileScript, compileTemplate, parse } from '@vue/compiler-sfc'
import FloaterControl from '../components/controls/FloaterControl.vue'
import source from '../components/controls/FloaterControl.vue?raw'

const state = vi.hoisted(() => ({ draggable: null, store: null, saved: {}, keepInView: null, window: null }))

vi.mock('@vueuse/core', async (importOriginal) =>
{
	const original = await importOriginal()
	return {
		...original,
		useDraggable: (target, options) => { state.draggable = { target, options } },
		useLocalStorage: (key, value, options) => original.useLocalStorage(key, value,
			{ ...options, window: state.window, listenToStorageChanges: false }),
	}
})
vi.mock('../stores/AppStore', () => ({ useAppStore: () => state.store }))
vi.mock('../composables/UseKeepInView', () => ({ useKeepInView: options => { state.keepInView = options } }))

const filename = 'FloaterControl.vue'
const { descriptor } = parse(source, { filename })
const script = compileScript(descriptor, { id: filename })
const template = compileTemplate({
	source: descriptor.template.content, filename, id: filename,
	compilerOptions: { mode: 'function', prefixIdentifiers: true, bindingMetadata: script.bindings }
})
if (template.errors.length) throw template.errors[0]
FloaterControl.render = new Function('Vue', template.code)(Vue)

const modalTarget = { children: [] }
const renderer = Vue.createRenderer({
	createElement: (tag) => ({
		tag, props: {}, children: [],
		getBoundingClientRect()
		{
			const style = this.props.style
			const fixed = this.props.class.includes('fixed')
			return {
				left: (style.left ? parseFloat(style.left) : 1000 - 200 - parseFloat(style.right)) - (fixed ? 0 : window.scrollX),
				top: (style.top ? parseFloat(style.top) : 800 - 100 - parseFloat(style.bottom)) - (fixed ? 0 : window.scrollY),
			}
		},
	}),
	createText: (text) => ({ text }),
	createComment: (text) => ({ text }),
	setText: (node, text) => { node.text = text },
	setElementText: (node, text) => { node.text = text },
	parentNode: (node) => node.parent,
	nextSibling: (node) => node.parent?.children[node.parent.children.indexOf(node) + 1] || null,
	insert: (node, parent, anchor) =>
	{
		node.parent = parent
		const index = anchor ? parent.children.indexOf(anchor) : -1
		parent.children.splice(index < 0 ? parent.children.length : index, 0, node)
	},
	remove: (node) => { node.parent.children.splice(node.parent.children.indexOf(node), 1) },
	patchProp: (node, key, previous, value) => { node.props[key] = value },
	querySelector: () => modalTarget,
})

async function mountFloater(props, slots = {})
{
	const root = { children: [] }
	const app = renderer.createApp({ render: () => Vue.h(FloaterControl, props.value, slots) })
	app.provide(Vue.ssrContextKey, {})
	app.component('IconSymbol', { render: () => Vue.h('i') })
	app.mount(root)
	await Vue.nextTick()
	return app
}

describe('FloaterControl drag handle', () =>
{
	beforeEach(() =>
	{
		state.store = Vue.reactive({ activeFloater: '' })
		state.draggable = null
		state.saved = {}
		state.keepInView = null
		modalTarget.children = []
		state.window = {
			scrollX: 30, scrollY: 40,
			localStorage: {
				getItem: key => state.saved[key] ?? null,
				setItem: (key, value) => { state.saved[key] = String(value) },
				removeItem: key => { delete state.saved[key] },
			},
			dispatchEvent: () => {},
		}
		vi.stubGlobal('window', state.window)
		vi.stubGlobal('CustomEvent', class { constructor(type, options) { this.type = type; this.detail = options.detail } })
	})

	afterEach(() => vi.unstubAllGlobals())

	it('uses the header by default, including a custom header slot', async () =>
	{
		const props = Vue.ref({ name: 'test', modelValue: true })
		const app = await mountFloater(props, {
			header: () => Vue.h('div', { id: 'custom-header' }, 'Custom'),
			default: () => Vue.h('div', { id: 'content' }, 'Content'),
		})
		const floater = state.draggable.target.value
		const handle = state.draggable.options.handle.value
		expect(handle).toBe(floater.children[0])
		expect(handle.children.some(child => child.props?.id === 'custom-header')).toBe(true)
		expect(handle).not.toBe(floater)
		app.unmount()
	})

	it('switches the drag handle reactively without changing drag coordinates', async () =>
	{
		const props = Vue.ref({ name: 'test', modelValue: true, initialX: 10, initialY: 20 })
		const app = await mountFloater(props)
		const { target, options } = state.draggable
		expect(options.handle.value).toBe(target.value.children[0])
		props.value = { ...props.value, dragAnywhere: true }
		await Vue.nextTick()
		expect(options.handle.value).toBe(target.value)
		options.onStart({}, { clientX: 100, clientY: 100 })
		options.onMove({}, { clientX: 115, clientY: 120 })
		await Vue.nextTick()
		expect(target.value.props.style).toMatchObject({ left: '25px', top: '40px' })
		props.value = { ...props.value, dragAnywhere: false }
		await Vue.nextTick()
		expect(options.handle.value).toBe(target.value.children[0])
		app.unmount()
	})

	it.each([
		[undefined, 10, 20],
		['top-left', 10, 20],
		['top-right', 790, 20],
		['bottom-left', 10, 680],
		['bottom-right', 790, 680],
	])('initializes %s offsets from the requested corner', async (anchor, left, top) =>
	{
		const props = Vue.ref({ name: 'test', modelValue: true, anchor, initialX: 10, initialY: 20, showXY: true })
		const app = await mountFloater(props)
		await Vue.nextTick()
		expect(state.draggable.target.value.props.style).toEqual({ left: `${left}px`, top: `${top}px` })
		app.unmount()
	})

	it('uses viewport coordinates for fixed floaters and permits dragging and resetting', async () =>
	{
		const props = Vue.ref({ name: 'test', modelValue: true, fixed: true, anchor: 'bottom-right', initialX: 10, initialY: 20 })
		const app = await mountFloater(props)
		await Vue.nextTick()
		const { target, options } = state.draggable
		expect(target.value.props.style).toEqual({ left: '790px', top: '680px' })
		expect(state.keepInView.enabled.value).toBe(true)
		options.onStart({}, { clientX: 100, clientY: 100 })
		options.onMove({}, { clientX: 115, clientY: 120 })
		await Vue.nextTick()
		expect(target.value.props.style).toEqual({ left: '805px', top: '700px' })
		const header = target.value.children[0].children.find(child => child.props?.onContextmenu)
		header.props.onContextmenu({ preventDefault() {} })
		await Vue.nextTick()
		await Vue.nextTick()
		expect(target.value.props.style).toEqual({ left: '790px', top: '680px' })
		app.unmount()
	})

	it('restores saved left/top coordinates regardless of anchor', async () =>
	{
		state.saved = { test_x: '125', test_y: '250' }
		const props = Vue.ref({ name: 'test', modelValue: true, anchor: 'bottom-right', initialX: 10, initialY: 20, showXY: true })
		const app = await mountFloater(props)
		const { target, options } = state.draggable
		expect(target.value.props.style).toEqual({ left: '125px', top: '250px' })
		options.onStart({}, { clientX: 100, clientY: 100 })
		options.onMove({}, { clientX: 115, clientY: 120 })
		await Vue.nextTick()
		expect(target.value.props.style).toEqual({ left: '140px', top: '270px' })
		app.unmount()
	})

	it('initializes an unsaved axis when first shown', async () =>
	{
		state.saved = { test_x: '125' }
		const props = Vue.ref({ name: 'test', modelValue: false, anchor: 'bottom-right', initialX: 10, initialY: 20 })
		const app = await mountFloater(props)
		expect(state.draggable.target.value).toBe(null)
		props.value = { ...props.value, modelValue: true }
		await Vue.nextTick()
		await Vue.nextTick()
		expect(state.draggable.target.value.props.style).toEqual({ left: '125px', top: '680px' })
		app.unmount()
	})

	it('validates the anchor values', () =>
	{
		expect(FloaterControl.props.anchor.validator('bottom-right')).toBe(true)
		expect(() => FloaterControl.props.anchor.validator('bottomRight')).toThrow('[FloaterControl.anchor]')
		expect(() => FloaterControl.props.anchor.validator('')).toThrow('[FloaterControl.anchor]')
	})
})
