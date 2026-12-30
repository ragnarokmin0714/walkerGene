import { GALLERY_PHOTOS } from '../../src/content/draft-pages'
import { DRAFT_QUESTIONS } from '../../src/content/draft-questions'
import { PHOTOS } from '../../src/content/photos'
import { accession, WORKS } from '../../src/content/works'
import { expect, test } from './fixtures'

const RED = '/zh-TW/early/red'
const WHITE = '/zh-TW/early/white'
const altOf = (id: keyof typeof PHOTOS) => PHOTOS[id].alt['zh-TW']

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test.describe('緋紅構成的分頁', () => {
  test('藝廊：挑哪一張，敲碎之後露出的就是哪一張', async ({ page }) => {
    await page.goto(`${RED}/gallery/`)
    await expect(page.locator('.smash-canvas canvas')).toHaveAttribute('data-state', 'ready')

    for (const at of [6, 2]) {
      const pick = page.getByRole('button', { name: `第 ${at + 1} 張，共 12 張` }).and(page.locator('[aria-pressed]'))

      await pick.click()
      await expect(page.locator('.red-caption')).toHaveText(altOf(GALLERY_PHOTOS.red[at]))
      await expect(pick).toHaveAttribute('aria-pressed', 'true')
    }
  })

  test('商店：鐵捲門沒拉開之前，鍵盤走不到架上；拉開之後只能看', async ({ page }) => {
    await page.goto(`${RED}/shopping/`)

    const handle = page.locator('.shutter-handle')
    const room = page.locator('.shutter-room')

    await expect(room).toHaveAttribute('inert')
    await handle.press('Enter')
    await expect(handle).toHaveAttribute('aria-expanded', 'true')
    await expect(room).not.toHaveAttribute('inert')
    await expect(room.getByText('非賣品')).toHaveCount(WORKS.length)
    await expect(room.getByRole('link', { name: WORKS[0].name })).toHaveAttribute('href', `/zh-TW/works/${WORKS[0].slug}/`)

    // 抓著往下推，放手之後自己關上；門一開，把手就跟著捲到畫面外了
    await handle.scrollIntoViewIfNeeded()

    const { x, y, width } = await handle.boundingBox() ?? { x: 0, y: 0, width: 0 }

    await page.mouse.move(x + width / 2, y + 10)
    await page.mouse.down()
    await page.mouse.move(x + width / 2, y + 360, { steps: 8 })
    await page.mouse.up()
    await expect(handle).toHaveAttribute('aria-expanded', 'false')
    await expect(room).toHaveAttribute('inert')
  })

  test('問與答：選一題，黑板寫出那一題的答案；再選一次就擦掉', async ({ page }) => {
    await page.goto(`${RED}/qa/`)

    const shown = page.locator('.chalk-answers [data-shown]')

    for (const { question, answer } of DRAFT_QUESTIONS.red['zh-TW']) {
      await page.getByRole('button', { name: question }).click()
      await expect(shown).toHaveText(answer)
    }
    await page.getByRole('button', { name: DRAFT_QUESTIONS.red['zh-TW'][5].question }).click()
    await expect(shown).toHaveText('選一題，粉筆會把答案寫在這裡。')
  })
})

test.describe('素白行跡的分頁', () => {
  test('藝廊：抽哪一張，大紙上就是哪一張', async ({ page }) => {
    await page.goto(`${WHITE}/gallery/`)
    await expect(page.locator('.white-big canvas')).toHaveAttribute('data-state', /ready|failed/)
    await page.getByRole('button', { name: '第 8 張，共 12 張' }).and(page.locator('[aria-pressed]')).click()
    await expect(page.locator('.white-caption')).toContainText(altOf(GALLERY_PHOTOS.white[7]))
  })

  test('商店：裝幾件，收據就有幾行，合計永遠是 0', async ({ page }) => {
    await page.goto(`${WHITE}/shopping/`)

    const receipt = page.getByRole('region', { name: '收據' })
    const [first, second] = WORKS

    await expect(receipt).toContainText('還沒有裝任何東西。')
    await page.getByRole('button', { name: `${second.name}：裝進信封` }).click()
    await page.getByRole('button', { name: `${first.name}：裝進信封` }).click()
    await expect(receipt.getByRole('listitem')).toHaveText([
      `${accession(second)}${second.name}0 元`, `${accession(first)}${first.name}0 元`,
    ])
    await expect(receipt.locator('.receipt-total')).toHaveText('合計2 件0 元')
    await page.getByRole('button', { name: `${second.name}：拿出來` }).click()
    await expect(receipt.getByRole('listitem')).toHaveCount(1)
  })

  test('問與答：打開之前答案讀不到，每一張各自開關', async ({ page }) => {
    await page.goto(`${WHITE}/qa/`)

    const [one, two] = DRAFT_QUESTIONS.white['zh-TW']
    const answerOf = (answer: string) => page.locator('.ink-slip > div').filter({ hasText: answer })

    await expect(answerOf(one.answer)).toHaveAttribute('inert')
    await page.getByRole('button', { name: one.question }).click()
    await page.getByRole('button', { name: two.question }).press('Enter')
    await expect(answerOf(one.answer)).not.toHaveAttribute('inert')
    await expect(answerOf(two.answer)).not.toHaveAttribute('inert')
    await page.getByRole('button', { name: one.question }).click()
    await expect(answerOf(one.answer)).toHaveAttribute('inert')
  })
})

// 兩個登入頁都承諾不送出、不存；承諾要是真的
for (const { path, fill, done } of [
  { path: `${RED}/login/`, fill: { 名字: 'tester', 代號: 'only-a-test' }, done: '八個缺口都對到正上方，鎖開了。' },
  { path: `${WHITE}/login/`, fill: { 名字: 'tester' }, done: '墨聚成了「tester」。' },
]) {
  test(`${path} 打的字不送出，也不會留下來`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('main canvas').last()).toHaveAttribute('data-state', 'ready')

    const sent: string[] = []

    page.on('request', (request) => sent.push(`${request.method()} ${request.url()} ${request.postData() ?? ''}`))
    for (const [label, text] of Object.entries(fill)) await page.getByRole('textbox', { name: label }).fill(text)
    await page.getByRole('textbox', { name: '名字' }).press('Enter')
    await expect(page.getByText(done)).toBeVisible()
    await expect(page).toHaveURL(path)
    expect(sent.filter((request) => /tester|only-a-test|POST/.test(request))).toEqual([])

    const kept = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]))

    expect(kept).not.toMatch(/tester|only-a-test/)
    await page.reload()
    await expect(page.getByRole('textbox', { name: '名字' })).toHaveValue('')
  })
}
