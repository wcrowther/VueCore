import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createRenderer, h, nextTick, reactive, ref, ssrContextKey } from 'vue'
import { useStorage } from '@vueuse/core'
import AppSidebar from '../components/layout/AppSidebar.vue'

const state = vi.hoisted(() => ({ width: null, store: null }))
const storageValues = vi.hoisted(() => new Map())

vi.mock('@vueuse/core', async (importOriginal) =>
{
    const original = await importOriginal()
    return { ...original, useElementSize: () => ({ width: state.width }) }
})

vi.mock('../stores/AppStore', () => ({ useAppStore: () => state.store }))

const storage = {
    getItem: (key) => storageValues.get(key) ?? null,
    setItem: (key, value) => storageValues.set(key, value),
    removeItem: (key) => storageValues.delete(key),
}

const renderer = createRenderer({
    createElement: () => ({}),
    createText: (text) => ({ text }),
    createComment: (text) => ({ text }),
    setText: () => {},
    setElementText: () => {},
    parentNode: () => null,
    nextSibling: () => null,
    insert: () => {},
    remove: () => {},
    patchProp: () => {},
})

function mountSidebar()
{
    state.width = ref(0)
    state.store = reactive({ sideBarHidden: useStorage('sideBarHidden', false, storage) })
    const app = renderer.createApp({ ...AppSidebar, render: () => h('div') })
    app.provide(ssrContextKey, {})
    app.mount({})
    return app
}

describe('AppSidebar persistence', () =>
{
    beforeEach(() => storageValues.clear())

    it.each([[true, 800], [false, 400]])(
        'preserves saved hidden=%s on initial width %s',
        async (hidden, width) =>
        {
            storageValues.set('sideBarHidden', String(hidden))
            const app = mountSidebar()
            state.width.value = width
            await nextTick()
            expect(state.store.sideBarHidden).toBe(hidden)
            expect(storageValues.get('sideBarHidden')).toBe(String(hidden))
            app.unmount()
        }
    )

    it('updates and saves the state on later breakpoint crossings', async () =>
    {
        const app = mountSidebar()
        state.width.value = 800
        await nextTick()
        state.width.value = 500
        await nextTick()
        expect(state.store.sideBarHidden).toBe(true)
        expect(storageValues.get('sideBarHidden')).toBe('true')

        state.width.value = 501
        await nextTick()
        expect(state.store.sideBarHidden).toBe(false)
        expect(storageValues.get('sideBarHidden')).toBe('false')
        app.unmount()
    })
})
