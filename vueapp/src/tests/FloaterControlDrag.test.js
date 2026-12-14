import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as Vue from 'vue'
import { compileScript, compileTemplate, parse } from '@vue/compiler-sfc'
import FloaterControl from '../components/controls/FloaterControl.vue'
import source from '../components/controls/FloaterControl.vue?raw'

const state = vi.hoisted(() => ({ draggable: null, store: null }))

vi.mock('@vueuse/core', async (importOriginal) =>
{
	const original = await importOriginal()
	const { ref } = await import('vue')
	return {
		...original,
		useDraggable: (target, options) => { state.draggable = { target, options } },
		useLocalStorage: (_key, value) => ref(value),
	}
})
vi.mock('../stores/AppStore', () => ({ useAppStore: () => state.store }))
vi.mock('../composables/UseKeepInView', () => ({ useKeepInView: () => {} }))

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
	createElement: (tag) => ({ tag, props: {}, children: [] }),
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
		modalTarget.children = []
	})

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
})
