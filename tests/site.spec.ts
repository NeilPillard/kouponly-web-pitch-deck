import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('aligns the QR download hero with the homepage', async ({ page }) => {
  const homeLayout = await page.locator('.life-hero').evaluate((hero) => {
    const { x, width } = hero.getBoundingClientRect()
    return { x, width, columns: getComputedStyle(hero).gridTemplateColumns }
  })

  await page.goto('/download')
  await expect(page).toHaveURL(/\/download$/)
  const downloadHero = page.locator('.life-hero')
  await expect(downloadHero).toHaveCSS('grid-template-columns', homeLayout.columns)
  expect(await downloadHero.boundingBox()).toMatchObject({
    x: homeLayout.x,
    width: homeLayout.width,
  })
  await expect(page.getByRole('heading', { name: 'Install on Android' })).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Download for Android (APK)' }),
  ).toHaveAttribute('href', /\/Kouponly\.apk$/)
  await expect(
    page.getByRole('link', { name: 'Join the WhatsApp community' }),
  ).toHaveAttribute('href', /^https:\/\/chat\.whatsapp\.com\//)
})

test('renders the student journey and switches the product previews with the keyboard', async ({
  page,
}) => {
  await expect(
    page.getByRole('heading', { name: 'College life. But better.' }),
  ).toBeVisible()
  await expect(
    page.getByAltText('Kouponly app showing nearby places in Explore'),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Explore Kouponly' }).click()
  await expect(page).toHaveURL(/#explore$/)
  await expect(
    page.getByRole('heading', { name: 'Everything college life should be.' }),
  ).toBeVisible()
  await expect(
    page.locator('#deals').getByRole('link', { name: 'Find deals in the app' }),
  ).toHaveAttribute('href', '/download')

  await page.getByRole('tab', { name: 'Discover' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Save' })).toBeFocused()
  await expect(page.getByRole('tabpanel', { name: 'Save' })).toContainText('In the app')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tabpanel', { name: 'Earn' })).toContainText(
    'Creator interest open',
  )
  await page.keyboard.press('End')
  await expect(
    page.getByRole('tabpanel', { name: 'Community' }).getByRole('link'),
  ).toHaveAttribute('href', /^https:\/\/chat\.whatsapp\.com\//)

  const faq = page.locator('#faq details').first()
  await faq.locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(faq).toHaveAttribute('open', '')
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBe(0)
})

test('makes student and business calls to action available in the header', async ({
  page,
}) => {
  const header = page.getByRole('banner')
  await expect(header.getByRole('link', { name: 'Get the app' })).toHaveAttribute(
    'href',
    '/download',
  )
  const menu = header.getByRole('button', { name: 'Open menu' })
  const businessLink = header.getByRole('link', { name: 'For businesses' })
  if (await menu.isVisible()) {
    await menu.click()
    await expect(header.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    await expect(header.locator('summary')).toBeFocused()
    await expect(businessLink).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
    await expect(businessLink).toBeHidden()
    await menu.click()
  }
  const explore = header.locator('summary')
  await explore.click()
  await expect(header.getByRole('link', { name: 'Student deals' })).toHaveAttribute(
    'href',
    '/#deals',
  )
  await explore.click()
  await businessLink.click()
  await expect(page).toHaveURL(/\/brands$/)
})

test('has no automatically detectable accessibility violations', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])
})

test('keeps motion optional and lets readers pause the desktop marquee', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const animatedLine = page.locator('.life-hero-line').first()
  const strip = page.locator('.life-value-strip')
  const pause = page.getByRole('button', { name: 'Pause brand marquee' })

  await expect(animatedLine).toHaveCSS('animation-name', 'none')
  await expect(strip.getByText('Grow together', { exact: true }).first()).toBeVisible()
  await expect(pause).toBeHidden()

  await page.goto('/download')
  await expect(animatedLine).toHaveCSS('animation-name', 'none')
  await expect(
    page.getByRole('link', { name: 'Download for Android (APK)' }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Join the WhatsApp community' }),
  ).toBeVisible()

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(animatedLine).toHaveCSS('animation-name', 'kouponly-line')
  if ((page.viewportSize()?.width ?? 0) > 850) {
    await strip.evaluate((element) =>
      element.scrollIntoView({ behavior: 'instant', block: 'center' }),
    )
    await expect(strip).toHaveAttribute('data-motion-in-view', '')
    await pause.click()
    await expect(strip).toHaveAttribute('data-paused', 'true')
    await expect(strip.locator('.life-marquee-track')).toHaveCSS(
      'animation-play-state',
      'paused',
    )
    await page.getByRole('button', { name: 'Play brand marquee' }).click()
    await page.mouse.move(0, 0)
    await expect(strip.locator('.life-marquee-track')).toHaveCSS(
      'animation-play-state',
      'running',
    )
  } else {
    await expect(pause).toBeHidden()
  }
})

test('keeps brand, investor, waitlist, and privacy routes available', async ({
  page,
}) => {
  await page.goto('/brands')
  await expect(
    page.getByRole('heading', { name: 'Good businesses deserve to be discovered.' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Become a partner' }).click()
  await expect(page).toHaveURL(/#partner$/)
  await expect(page.getByRole('textbox', { name: 'Business name' })).toBeEditable()
  await page.getByRole('button', { name: 'Open email draft' }).click()
  await expect(page.locator('#partner input:invalid').first()).toBeFocused()
  await page.goto('/ugc-marketing#creators')
  await expect(
    page.getByRole('heading', { name: 'Tell us what you make.' }),
  ).toBeVisible()
  await expect(
    page.locator('#campaign').getByRole('textbox', { name: 'Brand or organization' }),
  ).toHaveAttribute('required', '')
  await expect(
    page.locator('#creators').getByRole('textbox', { name: /What kind of content/ }),
  ).toHaveAttribute('required', '')
  await page.goto('/investors')
  await expect(
    page.getByRole('heading', { name: 'The Student Ecosystem.' }),
  ).toBeVisible()
  await expect(page.locator('#site-navigation')).toHaveCount(1)
  await page.goto('/waitlist')
  await expect(
    page.getByRole('heading', { name: 'Get early access to Kouponly.' }),
  ).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Your name' })).toHaveAttribute(
    'required',
    '',
  )
  await expect(page.getByRole('textbox', { name: 'Email address' })).toHaveAttribute(
    'required',
    '',
  )
  await expect(page.getByRole('textbox', { name: /Mobile number/i })).toHaveAttribute(
    'required',
    '',
  )
  await expect(page.getByRole('textbox', { name: /Instagram handle/i })).toHaveCount(1)
  await page.goto('/privacy')
  await expect(
    page.getByRole('heading', { name: 'Your information, plainly explained.' }),
  ).toBeVisible()
  await expect(
    page.getByText(/we collect your name, email address, mobile\s+number/i),
  ).toBeVisible()
  await page.goto('/founders')
  await expect(
    page.getByRole('heading', { name: 'The people behind Kouponly.' }),
  ).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Neil Jose Pillard' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Aazam Thakur' })).toBeVisible()
  await expect(page.locator('.redesign-founders img')).toHaveCount(2)
})
