import { RED_PHOTOS, WHITE_PHOTOS } from '../../src/content/drafts'
import { PHOTOS } from '../../src/content/photos'
import { countFrames, expect, framesIn, test } from './fixtures'
import type { Locator } from '@playwright/test'

const RED = '/zh-TW/early/red/'
const WHITE = '/zh-TW/early/white/'
const altOf = (id: keyof typeof PHOTOS) => PHOTOS[id].alt['zh-TW']

/** 2D 畫布上有顏色的像素有幾個；給了範圍（佔畫布的比例）就只數那一塊 */
const painted = (canvas: Locator, area: readonly number[] = [0, 0, 1, 1]) => canvas.evaluate((element, [left, top, right, bottom]) => {
  const { width, height } = element as HTMLCanvasElement
  const [x, y] = [Math.floor(left * width), Math.floor(top * height)]
  const pixels = (element as HTMLCanvasElement).getContext('2d')
    ?.getImageData(x, y, Math.max(1, Math.ceil(right * width) - x), Math.max(1, Math.ceil(bottom * height) - y)).data ?? []
  let count = 0

  for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 60) count++

  return count
}, area)

const picture = (canvas: Locator) => canvas.evaluate((element) => (element as HTMLCanvasElement).toDataURL())

for (const [path, name] of [[RED, '緋紅構成'], [WHITE, '素白行跡']]) {
  test(`${name}：選單通往自己的四個分頁，現在這一頁會標出來`, async ({ page }) => {
    await page.goto(path)

    const menu = page.getByRole('navigation', { name: '首頁提案的選單' })

    for (const [label, slug] of [['Gallery', 'gallery/'], ['Shopping', 'shopping/'], ['Q&A', 'qa/'], ['Login', 'login/'], ['Home', '']]) {
      const link = menu.getByRole('link', { name: label })

      await link.click()
      await expect(page).toHaveURL(`${path}${slug}`)
      await expect(link).toHaveAttribute('aria-current', 'page')
      await expect(menu.locator('[aria-current]')).toHaveCount(1)
    }
  })

  test(`${name}：停用動態時畫面停著不動`, async ({ page }) => {
    await countFrames(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(path)
    await expect(page.locator('.draft-backdrop canvas')).toHaveAttribute('data-state', 'ready')
    await page.waitForTimeout(500)
    expect(await framesIn(page)).toBeLessThanOrEqual(2)
  })
}

test.describe('緋紅構成', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(RED)
  })

  test('點照片或按槌子都會換下一張', async ({ page }) => {
    const [, second, third] = RED_PHOTOS.work
    const caption = page.locator('.red-caption')

    // 照片可能還沒載好；先敲的那一下要記住
    await expect(page.locator('.smash-canvas canvas')).toHaveAttribute('data-state', 'ready')
    await page.getByRole('button', { name: '第 1 張' }).click()
    await expect(caption).toHaveText(altOf(second))
    await page.getByRole('button', { name: '敲碎它 露出下一張' }).press('Enter')
    await expect(caption).toHaveText(altOf(third))
  })

  test('拿粉筆在黑板上畫，再整塊擦掉', async ({ page }) => {
    const canvas = page.locator('.board-ink canvas')
    const chalk = page.getByRole('button', { name: '黃粉筆' })

    await chalk.click()
    await expect(chalk).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas).toHaveAttribute('data-state', 'ready')
    expect(await painted(canvas)).toBe(0)

    const drawAcross = async () => {
      const { x, y, width } = await canvas.boundingBox() ?? { x: 0, y: 0, width: 0 }
      // 黑板比畫面高，挑看得到的那一段
      const at = Math.max(y, 60) + 90

      await page.mouse.move(x + width * 0.2, at)
      await page.mouse.down()
      await page.mouse.move(x + width * 0.7, at + 30, { steps: 12 })
      await page.mouse.up()
    }

    await drawAcross()

    const drawn = await painted(canvas)

    expect(drawn).toBeGreaterThan(800)
    await page.getByRole('button', { name: '全部擦掉' }).click()
    await expect.poll(() => painted(canvas)).toBeLessThan(drawn * 0.05)

    // 放回去之後就不能畫了
    await chalk.click()
    await expect(chalk).toHaveAttribute('aria-pressed', 'false')
    await drawAcross()
    expect(await painted(canvas)).toBeLessThan(drawn * 0.05)
  })
})

test.describe('素白行跡', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
  })

  test('點照片換下一張', async ({ page }) => {
    await page.goto(WHITE)

    const photo = page.locator('.white-big')

    // 測試用的 Firefox 沒有 WebGL，會走下面那一項的退路
    await expect(photo.locator('canvas')).toHaveAttribute('data-state', /ready|failed/)
    await photo.getByRole('button').click()
    await expect(photo.locator('.white-caption')).toContainText(altOf(WHITE_PHOTOS.work[1]))
  })

  test('瀏覽器沒有 WebGL 時照樣看得到照片，也換得了', async ({ page }) => {
    await page.addInitScript(() => {
      const original = Reflect.get(HTMLCanvasElement.prototype, 'getContext')

      HTMLCanvasElement.prototype.getContext = function getContext(this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
        return kind === 'webgl' ? null : Reflect.apply(original, this, [kind, ...rest])
      } as typeof original
    })
    await page.goto(WHITE)

    const frame = page.locator('.white-big .ink-frame')

    await expect(frame.locator('canvas')).toHaveAttribute('data-state', 'failed')
    await expect(frame.locator('canvas')).toBeHidden()
    await expect(frame.locator('img')).toBeVisible()
    await frame.click()
    await expect(page.locator('.white-caption')).toContainText(altOf(WHITE_PHOTOS.work[1]))
  })

  test('腳印跟著捲動往下走，不會踩在文字上', async ({ page }) => {
    await page.goto(WHITE)

    const canvas = page.locator('.draft-backdrop canvas')

    await expect(canvas).toHaveAttribute('data-state', 'ready')
    await expect.poll(() => painted(canvas)).toBeGreaterThan(500)

    const before = await picture(canvas)

    await page.locator('#about').evaluate((element) => element.scrollIntoView({ behavior: 'instant', block: 'end' }))
    await expect.poll(() => picture(canvas)).not.toBe(before)
    await expect.poll(() => painted(canvas)).toBeGreaterThan(500)

    const texts = await page.locator('.white-about :is(h2, li, p)').evaluateAll((elements) => {
      const page = document.querySelector('.draft-backdrop canvas')?.getBoundingClientRect() ?? new DOMRect()

      return elements.map((element) => element.getBoundingClientRect())
        .filter(({ top, bottom }) => top > page.top && bottom < page.bottom)
        .map(({ left, top, right, bottom }) => [
          (left - page.left) / page.width, (top - page.top) / page.height, (right - page.left) / page.width, (bottom - page.top) / page.height,
        ])
    })

    expect(texts.length).toBeGreaterThan(4)
    for (const area of texts) expect(await painted(canvas, area)).toBe(0)
  })

  test('霧抹得開，字打得散，樹搖得動', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(WHITE)

    const lens = page.locator('.fog-lens').first()
    const letters = page.getByRole('button', { name: '墨滴聚成 WALKER GENE 這幾個字' })

    for (const [canvas, button] of [
      [lens.locator('canvas'), lens.getByRole('button', { name: '用手把霧抹開' })],
      [page.locator('.rain-scene canvas'), page.getByRole('button', { name: '搖一搖樹' })],
      [letters.locator('canvas'), letters],
    ]) {
      await button.scrollIntoViewIfNeeded()
      await expect(canvas).toHaveAttribute('data-state', 'ready')
      await button.click()
    }
    // 字聚回來之後，左右兩端都有墨
    for (const area of [[0, 0, 0.25, 1], [0.75, 0, 1, 1]]) {
      await expect.poll(() => painted(letters.locator('canvas'), area), { timeout: 15_000 }).toBeGreaterThan(1500)
    }
  })
})
