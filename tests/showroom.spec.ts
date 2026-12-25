import { test, expect, type Page } from '@playwright/test'

const car = (p: Page, id: string) => expect(p.locator('#stage')).toHaveAttribute('data-car', id)
const step = (p: Page, n: number) => expect(p.locator('#stage')).toHaveAttribute('data-step', String(n))
const action = (p: Page, name: string) =>
  p
    .locator('[data-action="' + name + '"]')
    .first()
    .click()
const ready = (p: Page) => expect(p.locator('.slide.active')).toHaveAttribute('data-mode', /webgl|stills/)
async function drag(page: Page, from: number, to: number) {
  await page.mouse.move(from, 400)
  await page.mouse.down()
  await page.mouse.move(to, 390, { steps: 5 })
  await page.mouse.up()
}

test('loads only the active GLB and neighbors, checks all named meshes', async ({ page }) => {
  const urls: string[] = []
  const errors: string[] = []
  page.on('request', (r) => {
    if (r.url().endsWith('.glb')) urls.push(r.url().split('/').pop()!)
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./')
  await ready(page)
  await expect.poll(() => urls.length).toBe(2)
  expect(urls).toEqual(['296.glb', 'svj.glb'])
  await expect(page.locator('.prev')).toBeDisabled()
  await page.mouse.move(110, 320)
  await page.mouse.move(1130, 350, { steps: 10 })
  await car(page, '296')
  for (const id of ['svj', 'p1', 'mc20', 'gt2']) {
    await action(page, 'next')
    await car(page, id)
    await ready(page)
    await expect(page.locator('.slide.active .poster')).toHaveJSProperty('complete', true)
  }
  await expect(page.locator('.next')).toBeDisabled()
  expect(urls).toEqual(['296.glb', 'svj.glb', 'p1.glb', 'mc20.glb', 'gt2.glb'])
  await action(page, 'prev')
  await car(page, 'mc20')
  await action(page, 'models')
  await page.locator('dialog [data-index="0"]').click()
  await car(page, '296')
  await ready(page)
  await action(page, 'specs')
  await expect(page.locator('dialog dl>div')).toHaveCount(7)
  await page.keyboard.press('Escape')
  expect(errors).toEqual([])
})

test('drag and trackpad lock the dominant axis and consume momentum once', async ({ page }) => {
  await page.goto('./')
  await ready(page)
  await drag(page, 840, 530)
  await car(page, 'svj')
  await drag(page, 400, 760)
  await car(page, '296')
  await drag(page, 400, 820)
  await car(page, '296')
  await page.evaluate(async () => {
    for (let i = 0; i < 30; i++) {
      window.dispatchEvent(new WheelEvent('wheel', { deltaX: 61 - i, deltaY: 17, cancelable: true }))
      await new Promise((resolve) => setTimeout(resolve, 44))
    }
  })
  await car(page, 'svj')
  await step(page, 0)
  await page.waitForTimeout(300)
  await page.mouse.wheel(-75, 0)
  await car(page, '296')
  await step(page, 0)
})

test('wheel through detail stops and back, exit and change during inspection', async ({ page }) => {
  await page.goto('./')
  await ready(page)
  for (const i of [1, 2, 3, 2, 1, 0, 1, 2, 3]) {
    const current = Number(await page.locator('#stage').getAttribute('data-step'))
    await page.mouse.wheel(9, (i - current) * 85)
    await step(page, i)
    if (i) await expect(page.locator('.caption.visible h2')).toBeVisible()
    else await expect(page.locator('.caption.visible')).toHaveCount(0)
    await page.waitForTimeout(270)
  }
  const last = await page.evaluate(() => scrollY)
  await page.mouse.wheel(0, 200)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(last)
  await page.evaluate((y) => scrollTo(0, y), last)
  await drag(page, 840, 440)
  await car(page, 'svj')
  await step(page, 0)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test('missing or corrupted GLB only affects that car', async ({ page }) => {
  await page.route('**/296.glb', (r) => r.fulfill({ status: 404 }))
  await page.route('**/svj.glb', (r) => r.fulfill({ body: 'broken', contentType: 'model/gltf-binary' }))
  await page.goto('./')
  for (const id of ['296', 'svj']) {
    await car(page, id)
    await expect(page.locator('.slide.active')).toHaveAttribute('data-mode', 'poster')
    await expect(page.locator('.poster')).toBeVisible()
    await action(page, 'details')
    await expect(page.locator('.caption.visible')).toBeVisible()
    await action(page, 'next')
  }
  await car(page, 'p1')
  await ready(page)
})

test('no WebGL, keyboard control, explicit model selection and reduced motion', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (...args: any[]) {
      return args[0].startsWith('webgl') ? null : orig.apply(this, args as any)
    } as typeof orig
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await page.keyboard.press('ArrowRight')
  await car(page, 'svj')
  await expect(page.locator('.poster')).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('.caption.visible')).toBeVisible()
  await page.locator('.steps [data-action="home"]').click()
  await page.locator('.ticks [data-index="4"]').click()
  await car(page, 'gt2')
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.keyboard.press('ArrowLeft')
  await car(page, 'mc20')
})

test('touch swipe changes car, native vertical scroll inspects without switching', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const client = await page.context().newCDPSession(page)
  await page.goto('http://127.0.0.1:4173/ALTOVIA/')
  await ready(page)
  async function swipe(x: number, y: number, dx: number, dy: number) {
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let i = 1; i <= 12; i++) {
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: x + (dx * i) / 12, y: y + (dy * i) / 12 }],
      })
      await page.waitForTimeout(20)
    }
    await page.waitForTimeout(180)
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  await swipe(330, 330, -260, 5)
  await car(page, 'svj')
  await swipe(160, 610, 8, -440)
  await step(page, 1)
  await expect(page.locator('.caption.visible')).toBeVisible()
  await car(page, 'svj')
  await swipe(170, 165, -5, 440)
  await step(page, 0)
  await swipe(60, 300, 230, 8)
  await car(page, '296')
  await expect(page.locator('.stats')).toBeInViewport()
  await page.close()
})

test('live WebGL framing, caption timing and context loss recovery', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 760, height: 480 })
  // Exercise the real GPU path even when Chromium runs the WebGL implementation in software.
  await page.addInitScript(() => {
    const ext = WebGL2RenderingContext.prototype.getExtension
    WebGL2RenderingContext.prototype.getExtension = function (name: string) {
      return name === 'WEBGL_debug_renderer_info' ? null : ext.call(this, name)
    }
  })
  await page.goto('./')
  const active = page.locator('.slide.active')
  await expect(active).toHaveAttribute('data-mode', 'webgl', { timeout: 50000 })
  const canvas = active.locator('canvas')
  await expect(canvas).toHaveCount(1)
  await expect(canvas).toBeVisible()
  expect(
    await page.evaluate(() => {
      document.querySelector<HTMLButtonElement>('.hint')!.click()
      return !document.querySelector('.caption.visible')
    }),
  ).toBe(true)
  await expect(page.locator('.caption.visible')).toContainText('Передняя оптика', { timeout: 40000 })
  await canvas.evaluate((el) => {
    const gl = (el as HTMLCanvasElement).getContext('webgl2')!
    gl.getExtension('WEBGL_lose_context')!.loseContext()
  })
  await expect(active).toHaveAttribute('data-mode', 'poster', { timeout: 40000 })
  await expect(page.locator('.poster')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await car(page, 'svj')
  await step(page, 0)
})
