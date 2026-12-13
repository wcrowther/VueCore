import { describe, expect, it, vi } from 'vitest'
import * as Vue from 'vue'
import { compileScript, compileTemplate, parse } from '@vue/compiler-sfc'
import TextInput from '../components/inputs/TextInput.vue'
import source from '../components/inputs/TextInput.vue?raw'

const filename = 'TextInput.vue'
const { descriptor } = parse(source, { filename })
const script = compileScript(descriptor, { id: filename })
const template = compileTemplate({
	source: descriptor.template.content, filename, id: filename,
	compilerOptions: { mode: 'function', prefixIdentifiers: true, bindingMetadata: script.bindings }
})
if (template.errors.length) throw template.errors[0]
TextInput.render = new Function('Vue', template.code)(Vue)

const renderer = Vue.createRenderer({
	createElement: (tag) => ({
		tagName: tag.toUpperCase(), props: {}, children: [], listeners: {},
		addEventListener(name, listener) { this.listeners[name] = listener },
		removeEventListener() {}
	}),
	createText: (text) => ({ text }),
	createComment: (text) => ({ text }),
	setText: (node, text) => { node.text = text },
	setElementText: (node, text) => { node.text = text },
	parentNode: (node) => node.parent,
	nextSibling: () => null,
	insert: (node, parent) => { node.parent = parent; parent.children.push(node) },
	remove: () => {},
	patchProp: (node, key, previous, value) => { node.props[key] = value; node[key] = value }
})

function mountInput(props)
{
	const root = { children: [] }
	const app = renderer.createApp({ render: () => Vue.h(TextInput, { labelName: 'Value', ...props }) })
	app.provide(Vue.ssrContextKey, {})
	app.mount(root)
	const wrapper = root.children[0]
	const input = wrapper.children.find(child => child.tagName === 'INPUT')
	return { wrapper, input }
}

describe('TextInput type', () =>
{
	it('defaults to a text input without adding a type to its wrapper', () =>
	{
		const { wrapper, input } = mountInput({ modelValue: 'hello' })
		expect(input.props.type).toBe('text')
		expect(wrapper.props.type).toBeUndefined()
	})

	it('keeps number type and limits on the input and emits numeric updates', () =>
	{
		const update = vi.fn()
		const { wrapper, input } = mountInput({
			modelValue: 0.6, 'onUpdate:modelValue': update, modelModifiers: { number: true },
			type: 'number', min: '0.1', max: '3', step: '0.1'
		})
		expect(wrapper.props.type).toBeUndefined()
		expect(input.props).toMatchObject({ type: 'number', min: '0.1', max: '3', step: '0.1' })
		input.value = '1.2'
		input.listeners.input({ target: input })
		expect(update).toHaveBeenCalledWith(1.2)
	})
})
