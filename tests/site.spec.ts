import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const routes = [
  '/',
  '/students',
  '/brands',
  '/community',
  '/events',
  '/founders',
  '/investment',
  '/careers',
  '/contact',
  '/support',
  '/privacy',
  '/terms',
  '/delete-account',
]
test('all public pages are accessible and responsive', async ({ page }) => {
  test.setTimeout(120_000)
  for (const route of routes) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
      route,
    ).toBe(0)
    const results = await new AxeBuilder({ page }).analyze()
    expect
      .soft(
        results.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => ({ target: n.target, detail: n.failureSummary })),
        })),
        route,
      )
      .toEqual([])
  }
})
test('navigation and eligibility', async ({ page }) => {
  await page.goto('/')
  const header = page.getByRole('banner')
  if (await header.getByRole('button', { name: 'Menu' }).isVisible())
    await header.getByRole('button', { name: 'Menu' }).click()
  await expect(header.getByRole('link', { name: 'Get the app' })).toHaveAttribute(
    'href',
    '/download',
  )
  await page.goto('/students')
  await expect(page.locator('#deals')).toContainText('Available now')
  await expect(page.locator('#earn')).toContainText('Coming soon')
  await expect(page.locator('#grow')).toContainText('Coming soon')
  await page.goto('/community')
  await expect(
    page
      .locator('main .kp-community-hero')
      .getByRole('link', { name: '@kouponly', exact: true }),
  ).toHaveAttribute('href', 'https://www.instagram.com/kouponly/')
  await expect(
    page
      .locator('main .kp-community-hero')
      .getByRole('link', { name: '@kouponly.in', exact: true }),
  ).toHaveAttribute('href', 'https://www.instagram.com/kouponly.in/')
  await expect(
    page
      .locator('main .kp-community-hero')
      .getByRole('link', { name: 'Join the WhatsApp community' }),
  ).toHaveAttribute('href', /^https:\/\/chat\.whatsapp\.com\//)
  await expect(page.getByAltText(/Red Bull being handed/)).toBeVisible()
  await page.goto('/download')
  await expect(
    page.getByRole('link', { name: 'Download on the App Store' }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Get it on Google Play' })).toBeVisible()
})
test('vendor and enquiry forms submit locally', async ({ page }) => {
  await page.goto('/brands#apply')
  await page.getByLabel('Your name').fill('Local test')
  await page.getByLabel('Email address').fill('test@example.invalid')
  await page.getByLabel('Business name').fill('Local Test Cafe')
  await page.getByLabel('Phone number').fill('5550100000')
  await page.getByLabel('City').fill('Kochi')
  await expect(page.getByLabel('Business category')).toHaveCount(0)
  const optionalDetails = page.getByLabel(
    'Tell us about your business and proposed offers',
  )
  if (await optionalDetails.isVisible())
    await optionalDetails.fill('Synthetic QA application only')
  await page.getByRole('button', { name: 'Submit application' }).click()
  await expect(page.getByRole('status')).toContainText('No email was sent')
  await page.goto('/contact')
  await expect(page.locator('main form')).toHaveCount(0)
  await expect(page.locator('main a[href="mailto:info@kouponly.in"]')).toBeVisible()
})
test('legacy links redirect', async ({ page }) => {
  for (const [old, target] of [
    ['/for-businesses', '/brands'],
    ['/team', '/founders'],
    ['/blog', '/community'],
    ['/partner-with-us', '/brands#apply'],
    ['/workshops', '/students#grow'],
    ['/ugc-marketing', '/brands#apply'],
  ]) {
    await page.goto(old)
    await expect(page).toHaveURL(new RegExp(target + '$'))
  }
})

test('responsive layout and ambassador form submit locally', async ({
  page,
}, testInfo) => {
  await page.goto('/')
  expect(await page.getByRole('heading', { level: 1 }).innerText()).toMatch(
    /India’s student\s*super app\./i,
  )
  await expect(page.locator('.pb-benefits')).toBeHidden()
  const header = page.getByRole('banner')
  const height = (await header.boundingBox())?.height
  await page.evaluate(() => window.scrollTo(0, 900))
  if ((testInfo.project.use.viewport?.width ?? 0) > 900)
    expect((await header.boundingBox())?.height).toBe(height)
  await page.goto('/careers#ambassador-apply')
  await page.getByLabel('Your name').fill('Local test')
  await page.getByLabel('Email address').fill('test@example.invalid')
  await page.getByLabel('College or university').fill('Test college')
  await page.getByLabel('City').fill('Kochi')
  await page
    .getByLabel('Why would you like to become a Campus Ambassador?')
    .fill('Synthetic QA only')
  await page.getByRole('button', { name: 'Submit application' }).click()
  await expect(page.getByRole('status')).toContainText('No email was sent')
})

test('events page has an honest empty state and a local RSVP preview', async ({
  page,
}) => {
  await page.goto('/events')
  await expect(
    page.getByRole('heading', { name: 'Nothing scheduled yet.' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'RSVP now' })).toHaveCount(0)
  await page.goto('/events?preview=1')
  await page.getByRole('button', { name: 'RSVP now' }).click()
  await page.getByLabel('Full name').fill('Synthetic QA attendee')
  await page.getByLabel('Email address').fill('qa@example.invalid')
  await page.getByLabel('Phone number').fill('+91 9876543210')
  await page.getByLabel('College or university').fill('Test college')
  await page.getByRole('button', { name: 'Confirm RSVP' }).click()
  await expect(page.getByRole('status')).toContainText('no email was sent')
})

test('rectangle corners match the hero benefit across every public page', async ({
  page,
}) => {
  const cases: Record<string, string[]> = {
    '/': ['.pb-step-card', '.pb-polaroids figure', '.pb-polaroids img'],
    '/students': ['.kp-pillar', '.kp-event-photo img'],
    '/founders': ['.kp-founders article'],
    '/careers': [
      '.kp-business-benefits article',
      '.kp-form',
      '.kp-form input:not([name="honeypot"])',
      '.kp-form textarea',
      '.kp-event-photo img',
    ],
    '/contact': ['.kp-contact-grid article'],
    '/community': ['.kp-event-photo img'],
    '/brands': [
      '.kp-form',
      '.kp-form input:not([name="honeypot"])',
      '.kp-event-photo img',
    ],
    '/events': ['.kp-event-empty', '.kp-event-empty figure img'],
    '/events?preview=1': [
      '.kp-event-card',
      '.kp-event-card > img',
      '.kp-rsvp-panel',
      '.kp-rsvp-form',
      '.kp-rsvp-form input:not([name="honeypot"])',
    ],
  }
  for (const [route, selectors] of Object.entries(cases)) {
    await page.goto(route)
    if (route.includes('preview=1'))
      await page.getByRole('button', { name: 'RSVP now' }).click()
    for (const selector of selectors) {
      const elements = page.locator(selector)
      expect(await elements.count(), route + ': ' + selector).toBeGreaterThan(0)
      for (const element of await elements.all()) {
        if (!(await element.isVisible())) continue
        const corners = await element.evaluate((el) => {
          const style = getComputedStyle(el)
          return [
            style.borderTopLeftRadius,
            style.borderTopRightRadius,
            style.borderBottomLeftRadius,
            style.borderBottomRightRadius,
          ]
        })
        expect(corners, route + ': ' + selector).toEqual(['22px', '22px', '22px', '22px'])
      }
    }
  }
  await page.goto('/')
  await expect(page.locator('.pb-partner').first()).toHaveCSS('border-radius', '50%')
  await expect(page.locator('.pb-header-actions .pb-nav-app')).toHaveCSS(
    'border-radius',
    '999px',
  )
})

test('interior page positioning and footer links remain unobstructed', async ({
  page,
}) => {
  for (const route of routes.filter((route) => route !== '/')) {
    await page.goto(route)
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const footer = page.getByRole('contentinfo')
    await expect(footer).not.toHaveClass(/kp-footer--reveal/)
    const geometry = await page.evaluate(() => {
      const main = document.querySelector('#main-content')!.getBoundingClientRect()
      const foot = document.querySelector('.kp-footer')!.getBoundingClientRect()
      return {
        mainBottom: main.bottom,
        footerTop: foot.top,
        overflow:
          document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }
    })
    expect(geometry.footerTop, route).toBeGreaterThanOrEqual(geometry.mainBottom - 1)
    expect(geometry.overflow, route).toBe(0)
    const link = footer.getByRole('link', { name: 'Founders', exact: true })
    await link.scrollIntoViewIfNeeded()
    await link.click({ trial: true })
  }

  await page.goto('/events')
  const heading = await page.locator('.kp-events-hero h1').boundingBox()
  const inner = await page.locator('.kp-events-hero .kp-container').boundingBox()
  expect(
    Math.abs(heading!.x + heading!.width / 2 - inner!.x - inner!.width / 2),
  ).toBeLessThan(2)

  await page.goto('/brands')
  const form = await page.locator('.kp-partnership-form .kp-form-grid').boundingBox()
  const city = await page.getByLabel('City', { exact: true }).boundingBox()
  expect(Math.abs(city!.width - form!.width)).toBeLessThan(2)

  await page.goto('/community')
  const buttons = page.locator('.kp-community-next .kp-btn')
  const first = await buttons.nth(0).boundingBox()
  const second = await buttons.nth(1).boundingBox()
  if ((page.viewportSize()?.width ?? 0) > 700) {
    expect(Math.abs(first!.y + first!.height - second!.y - second!.height)).toBeLessThan(
      2,
    )
  }

  await page.goto('/privacy')
  for (const section of await page.locator('.privacy-content section').all())
    await expect(section.locator('h2')).toHaveCount(1)
})

test('mobile vendors see the application first and download badges are centered', async ({
  page,
}) => {
  const width = page.viewportSize()!.width
  await page.goto('/brands')
  const application = await page.locator('.kp-partnership-form').boundingBox()
  const intro = await page.locator('.kp-partnership-intro').boundingBox()
  if (width <= 1100) {
    expect(application!.y).toBeLessThan(intro!.y)
    const firstField = await page.getByLabel('Your name').boundingBox()
    expect(firstField!.y).toBeLessThan(page.viewportSize()!.height / 2)
  } else {
    expect(intro!.x).toBeLessThan(application!.x)
  }
  await page.goto('/')
  const badges = page.locator('.pb-download-options .pb-stores')
  const group = await badges.boundingBox()
  if (width <= 900) {
    expect(Math.abs(group!.x + group!.width / 2 - width / 2)).toBeLessThan(2)
  }
  await expect(badges.getByRole('link')).toHaveCount(2)
})
