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
	createElement: type => Vue.markRaw({ type, props: {}, children: [], style: { display: '' } }),
	createText: text => Vue.markRaw({ text }),
	createComment: text => Vue.markRaw({ text }),
	setText: (node, text) => { node.text = text },
	setElementText: (node, text) => { node.text = text; node.children = [] },
	parentNode: node => node.parent,
	nextSibling: node => node.parent.children[node.parent.children.indexOf(node) + 1] || null,
	insert: (node, parent, anchor) =>
	{
		if (node === anchor) return
		if (node.parent)
		{
			const oldIndex = node.parent.children.indexOf(node)
			if (oldIndex >= 0) node.parent.children.splice(oldIndex, 1)
		}
		node.parent = parent
		const index = anchor ? parent.children.indexOf(anchor) : -1
		parent.children.splice(index < 0 ? parent.children.length : index, 0, node)
	},
	remove: node =>
	{
		const index = node.parent.children.indexOf(node)
		if (index < 0) throw new Error('Removed node not found in parent')
		node.parent.children.splice(index, 1)
	},
	patchProp: (node, key, previous, value) => { node.props[key] = value }
})

function findAll(node, predicate)
{
	return [
		...(predicate(node) ? [node] : []),
		...(node.children || []).flatMap(child => findAll(child, predicate))
	]
}

function mountControl(initialProps = {}, slots = {})
{
	const props = Vue.ref(initialProps)
	const root = { children: [] }
	const app = renderer.createApp({
		render: () => Vue.h(SideBySideControl, props.value, {
			first: slots.first || (() => Vue.h('p', 'first content')),
			second: slots.second || (() => Vue.h('p', 'second content'))
		})
	})
	app.provide(Vue.ssrContextKey, {})
	app.component('TabsControl', TabsControl)
	app.mount(root)
	const byText = text => findAll(root, node =>
	{
		if (node.text !== text) return false
		for (let current = node; current; current = current.parent)
			if (current.style?.display === 'none') return false
		return true
	})
	return { app, props, root, byText }
}

describe('SideBySideControl', () =>
{
	beforeEach(() => { state.width.value = 0 })

	it('uses custom labels without changing the slots, even for equal or updated labels', async () =>
	{
		const control = mountControl({ FirstName: 'Same', SecondName: 'Same' })
		await Vue.nextTick()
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
		await Vue.nextTick()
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

	it('preserves both slot instances and the selected tab across layout changes', async () =>
	{
		const mounted = vi.fn()
		const unmounted = vi.fn()
		const StatefulContent = {
			props: ['name'],
			setup(props)
			{
				const count = Vue.ref(0)
				Vue.onMounted(() => mounted(props.name))
				Vue.onUnmounted(() => unmounted(props.name))
				return () => Vue.h('button', { onClick: () => count.value++ }, `${props.name}: ${count.value}`)
			}
		}
		const control = mountControl({}, {
			first: () => Vue.h(StatefulContent, { name: 'first' }),
			second: () => Vue.h(StatefulContent, { name: 'second' })
		})
		await Vue.nextTick()
		expect(mounted).toHaveBeenCalledTimes(2)
		control.byText('first: 0')[0].props.onClick()
		control.byText('Second')[0].parent.props.onClick()
		await Vue.nextTick()
		control.byText('second: 0')[0].props.onClick()
		await Vue.nextTick()
		expect(control.byText('second: 1')).toHaveLength(1)

		state.width.value = 769
		await Vue.nextTick()
		expect(control.byText('first: 1')).toHaveLength(1)
		expect(control.byText('second: 1')).toHaveLength(1)
		expect(mounted).toHaveBeenCalledTimes(2)
		expect(unmounted).not.toHaveBeenCalled()

		state.width.value = 768
		await Vue.nextTick()
		expect(control.byText('first: 1')).toHaveLength(0)
		expect(control.byText('second: 1')).toHaveLength(1)
		control.byText('First')[0].parent.props.onClick()
		await Vue.nextTick()
		expect(control.byText('first: 1')).toHaveLength(1)
		expect(mounted).toHaveBeenCalledTimes(2)
		expect(unmounted).not.toHaveBeenCalled()
		control.app.unmount()
		expect(unmounted).toHaveBeenCalledTimes(2)
	})
})
