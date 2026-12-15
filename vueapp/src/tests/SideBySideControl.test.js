import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as Vue from 'vue'
import { compileScript, compileTemplate, parse } from '@vue/compiler-sfc'
import SideBySideControl from '../components/controls/SideBySideControl.vue'
import sideBySideSource from '../components/controls/SideBySideControl.vue?raw'
import TabsControl from '../components/controls/TabsControl.vue'
import tabsSource from '../components/controls/TabsControl.vue?raw'

const state = vi.hoisted(() => ({ width: null }))

vi.mock('@vueuse/core', async () =>
{
	const { ref } = await import('vue')
	state.width = ref(0)
	return { useElementSize: () => ({ width: state.width }) }
})

function installRender(component, source, filename)
{
	const { descriptor } = parse(source, { filename })
	const script = compileScript(descriptor, { id: filename })
	const template = compileTemplate({
		source: descriptor.template.content, filename, id: filename,
		compilerOptions: { mode: 'function', prefixIdentifiers: true, bindingMetadata: script.bindings }
	})
	if (template.errors.length) throw template.errors[0]
	component.render = new Function('Vue', template.code)(Vue)
}

installRender(SideBySideControl, sideBySideSource, 'SideBySideControl.vue')
installRender(TabsControl, tabsSource, 'TabsControl.vue')

const renderer = Vue.createRenderer({
	createElement: type => ({ type, props: {}, children: [] }),
	createText: text => ({ text }),
	createComment: text => ({ text }),
	setText: (node, text) => { node.text = text },
	setElementText: (node, text) => { node.text = text; node.children = [] },
	parentNode: node => node.parent,
	nextSibling: node => node.parent.children[node.parent.children.indexOf(node) + 1] || null,
	insert: (node, parent, anchor) =>
	{
		node.parent = parent
		const index = anchor ? parent.children.indexOf(anchor) : -1
		parent.children.splice(index < 0 ? parent.children.length : index, 0, node)
	},
	remove: node => { node.parent.children.splice(node.parent.children.indexOf(node), 1) },
	patchProp: (node, key, previous, value) => { node.props[key] = value }
})

function findAll(node, predicate)
{
	return [
		...(predicate(node) ? [node] : []),
		...(node.children || []).flatMap(child => findAll(child, predicate))
	]
}

function mountControl(initialProps = {})
{
	const props = Vue.ref(initialProps)
	const root = { children: [] }
	const app = renderer.createApp({
		render: () => Vue.h(SideBySideControl, props.value, {
			first: () => Vue.h('p', 'first content'),
			second: () => Vue.h('p', 'second content')
		})
	})
	app.provide(Vue.ssrContextKey, {})
	app.component('TabsControl', TabsControl)
	app.mount(root)
	const byText = text => findAll(root, node => node.text === text)
	return { app, props, root, byText }
}

describe('SideBySideControl', () =>
{
	beforeEach(() => { state.width.value = 0 })

	it('uses custom labels without changing the slots, even for equal or updated labels', async () =>
	{
		const control = mountControl({ FirstName: 'Same', SecondName: 'Same' })
		expect(control.byText('Same')).toHaveLength(2)
		expect(control.byText('first content')).toHaveLength(1)
		expect(control.byText('second content')).toHaveLength(0)

		control.byText('Same')[1].parent.props.onClick()
		await Vue.nextTick()
		expect(control.byText('second content')).toHaveLength(1)

		control.props.value = { FirstName: 'Overview', SecondName: 'Details' }
		await Vue.nextTick()
		expect(control.byText('Overview')).toHaveLength(1)
		expect(control.byText('Details')).toHaveLength(1)
		expect(control.byText('second content')).toHaveLength(1)
		control.app.unmount()
	})

	it('keeps tabs at any width when tabsOnly is enabled and restores breakpoint behavior', async () =>
	{
		state.width.value = 768
		const control = mountControl({ tabsOnly: true })
		expect(control.byText('First')).toHaveLength(1)

		state.width.value = 769
		await Vue.nextTick()
		expect(control.byText('First')).toHaveLength(1)
		expect(control.byText('second content')).toHaveLength(0)

		control.props.value = { tabsOnly: false }
		await Vue.nextTick()
		expect(control.byText('First')).toHaveLength(0)
		expect(control.byText('first content')).toHaveLength(1)
		expect(control.byText('second content')).toHaveLength(1)

		state.width.value = 768
		await Vue.nextTick()
		expect(control.byText('First')).toHaveLength(1)
		expect(control.byText('second content')).toHaveLength(0)
		control.app.unmount()
	})
})
