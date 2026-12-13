// @vitest-environment jsdom
/**
 * Automated accessibility checks. jsdom does no layout or painting, so colour
 * contrast and target sizes are not covered here: check those in a browser.
 */
import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import { createRouter, createMemoryHistory } from 'vue-router'
import { readFileSync } from 'node:fs'
import axe from 'axe-core'

let i18n, LobbyView, DuelView, PracticeView
let mounted = []

beforeAll(async () => {
  window.matchMedia = () => ({ matches: false, addEventListener() {} })
  window.HTMLDialogElement.prototype.showModal = function () { this.open = true }
  window.HTMLCanvasElement.prototype.getContext = () => null
  ;({ i18n } = await import('../i18n/index.js'))
  LobbyView = (await import('../views/LobbyView.vue')).default
  DuelView = (await import('../views/DuelView.vue')).default
  PracticeView = (await import('../views/PracticeView.vue')).default
})

function unmountAll() {
  for (const { app, host } of mounted) {
    app.unmount()
    host.remove()
  }
  mounted = []
}

afterEach(unmountAll)

async function mount(component, props = {}) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:rest(.*)', component: { render: () => null } }],
  })
  const host = document.body.appendChild(document.createElement('main'))
  const app = createApp({ render: () => h(component, props) }).use(i18n).use(router)
  app.mount(host)
  mounted.push({ app, host })
  await nextTick()
  return host
}

async function violations() {
  const result = await axe.run(document.body, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
    rules: { 'color-contrast': { enabled: false } },
  })
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)
}

const session = { player1Name: 'Ana', player2Name: 'Budi' }

/** What Enter, Space and screen readers send: a click with no pointer. */
async function activate(element) {
  element.click()
  await nextTick()
}

describe('automated WCAG checks', () => {
  it('has no violations on the home screen', async () => {
    await mount(LobbyView)
    expect(await violations()).toEqual([])
  })

  it('has no violations on each setup screen', async () => {
    for (let mode = 0; mode < 3; mode++) {
      const host = await mount(LobbyView)
      await activate(host.querySelectorAll('nav button')[mode])
      expect(await violations()).toEqual([])
      unmountAll()
    }
  })

  it('has no violations in a duel', async () => {
    await mount(DuelView, { session: { ...session, playMode: 'duel' } })
    expect(await violations()).toEqual([])
  })

  it('has no violations in practice', async () => {
    await mount(PracticeView, { session: { ...session, playMode: 'practice' } })
    expect(await violations()).toEqual([])
  })

  it('does not disable zoom', () => {
    const html = readFileSync('index.html', 'utf8')
    expect(html).not.toMatch(/user-scalable\s*=\s*no|maximum-scale/)
  })
})

describe('keyboard', () => {
  it('types with the number keys', async () => {
    const host = await mount(PracticeView, { session: { playMode: 'practice' } })
    const answer = host.querySelector('.answer-box')
    const keys = [...host.querySelectorAll('.keypad-btn')]
    await activate(keys.find((k) => k.textContent.trim() === '1'))
    expect(answer.textContent.trim()).not.toBe('?')
  })

  it('opens the pause menu and leaves the duel without holding', async () => {
    const onExit = vi.fn()
    const host = await mount(DuelView, { session: { playMode: 'duel' }, onExit })
    await activate(host.querySelector('.duel-pause-btn'))
    await new Promise((resolve) => setTimeout(resolve, 250))
    await activate(host.querySelector('[aria-label="Kembali"]'))
    expect(onExit).toHaveBeenCalledOnce()
  })
})
