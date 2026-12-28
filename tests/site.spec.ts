import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { guidePaths } from '../src/seo-guides'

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
  ...guidePaths,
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
      .getByRole('link', { name: 'Instagram', exact: true }),
  ).toHaveAttribute('href', 'https://www.instagram.com/kouponly/')
  await expect(
    page
      .locator('main .kp-community-hero')
      .getByRole('link', { name: 'LinkedIn', exact: true }),
  ).toHaveAttribute('href', 'https://www.linkedin.com/company/kouponly')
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
        // The printed-photo mount uses the shared 22px outer radius. The
        // inset image is intentionally 12px tighter to follow the mount.
        const radius = selector === '.pb-polaroids img' ? '10px' : '22px'
        expect(corners, route + ': ' + selector).toEqual(Array(4).fill(radius))
      }
    }
  }
  await page.goto('/')
  const logos = page.getByRole('region', { name: 'Partner logos' })
  await logos.focus()
  await expect(logos).toBeFocused()
  if (page.viewportSize()!.width <= 900) {
    await logos.press('ArrowRight')
    await expect.poll(() => logos.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
  }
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

  await page.goto('/contact')
  const office = (await page.locator('.kp-contact-office').boundingBox())!
  const socials = (await page
    .locator('.kp-contact-options .kp-social-icons')
    .boundingBox())!
  expect(socials.y - office.y - office.height).toBeGreaterThanOrEqual(23)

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

test('conversion links and mobile partner controls stay aligned', async ({ page }) => {
  await page.goto('/')
  const width = page.viewportSize()!.width
  const download = page.locator('.kp-download-block')
  const follow = page.locator('.kp-follow-block')
  const storeLinks = download.locator('.pb-stores a')
  const firstStore = (await storeLinks.nth(0).boundingBox())!
  const secondStore = (await storeLinks.nth(1).boundingBox())!
  expect(Math.abs(firstStore.y - secondStore.y)).toBeLessThan(2)
  await expect(follow.getByRole('link')).toHaveCount(3)
  if (width <= 900) {
    await expect(page.locator('.kp-partner-actions--mobile')).toBeVisible()
    await expect(page.locator('.kp-partner-actions--desktop')).toBeHidden()
    await expect(page.locator('.pb-logo-pause')).toBeHidden()
    await expect(page.locator('.pb-polaroids')).toBeHidden()
    const logo = (await page.locator('header .kp-logo').boundingBox())!
    const install = (await page
      .locator('header .pb-header-actions .pb-nav-app')
      .boundingBox())!
    const menu = (await page.locator('header .kp-menu').boundingBox())!
    expect(logo.x + logo.width).toBeLessThanOrEqual(install.x)
    expect(install.x + install.width).toBeLessThanOrEqual(menu.x)
    expect(
      Math.abs(install.y + install.height / 2 - menu.y - menu.height / 2),
    ).toBeLessThan(2)
    expect(menu.x + menu.width).toBeLessThanOrEqual(width)
  } else {
    const a = (await download.boundingBox())!
    const b = (await follow.boundingBox())!
    expect(Math.abs(a.y - b.y)).toBeLessThan(2)
    expect(a.x).toBeLessThan(b.x)
  }
  await page.goto('/brands')
  await expect(page.locator('.kp-vendor-entry')).toHaveCount(0)
})

test('ambassador links land at the application form', async ({ page }) => {
  await page.goto('/students')
  await page
    .locator('main')
    .getByRole('link', { name: 'Apply to be an ambassador' })
    .click()
  await expect(page).toHaveURL(/\/careers#ambassador-apply$/)
  await expect(page.locator('#ambassador-form-title')).toBeFocused()
  await expect(page.locator('#ambassador-apply').getByLabel('Your name')).toBeInViewport()
  if (page.viewportSize()!.width <= 1100) {
    await page.goto('/')
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.getByRole('link', { name: 'Apply as a campus ambassador' }).click()
    await expect(page).toHaveURL(/\/careers#ambassador-apply$/)
    await expect(page.locator('#ambassador-form-title')).toBeFocused()
    await expect(
      page.locator('#ambassador-apply').getByLabel('Your name'),
    ).toBeInViewport()
  }
})

test('shared mobile header, compact footer and immediately visible store badges', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const width = page.viewportSize()!.width
  test.skip(width > 1100, 'Mobile and tablet navigation only')
  await page.goto('/')
  for (const badge of await page
    .locator('.pb-stores, .pb-stores img, .pb-stores a')
    .all()) {
    await expect(badge).toHaveCSS('animation-name', 'none')
    await expect(badge).toHaveCSS('opacity', '1')
  }
  const selectors = [
    'header .kp-logo',
    'header .pb-header-actions .pb-nav-app',
    'header .kp-menu',
  ]
  const baseline = await Promise.all(
    selectors.map((selector) => page.locator(selector).boundingBox()),
  )
  for (const route of [...routes, '/waitlist', '/not-found']) {
    await page.goto(route)
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    for (const [i, selector] of selectors.entries()) {
      const box = (await page.locator(selector).boundingBox())!
      expect(Math.abs(box.x - baseline[i]!.x), route + selector).toBeLessThan(2)
      expect(Math.abs(box.width - baseline[i]!.width), route + selector).toBeLessThan(2)
    }
    const footer = page.getByRole('contentinfo')
    await expect(footer.getByRole('link', { name: 'Privacy', exact: true })).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
      route,
    ).toBe(0)
  }
})

test('the only ribbon is desktop walkthrough scenery and releases with the phone', async ({
  page,
}) => {
  await page.goto('/')
  const result = await page.evaluate(() => {
    const hero = document.querySelector('.pb-hero--editorial')!
    const partners = document.querySelector('.pb-partners')!
    const walk = document.querySelector('.pb-walk')!
    const polaroids = document.querySelector('.pb-polaroids')!
    return {
      heroRibbon: getComputedStyle(hero, '::before').content,
      partnerBorder: getComputedStyle(partners).borderTopWidth,
      walkRibbon: getComputedStyle(walk, '::before').content,
      photoRibbon: getComputedStyle(polaroids, '::before').content,
    }
  })
  expect(result.heroRibbon).toBe('none')
  expect(result.partnerBorder).toBe('0px')
  expect(result.walkRibbon).toBe('none')
  expect(result.photoRibbon).toBe('none')
  const ribbon = page.locator('.pb-walk-ribbon')
  if (page.viewportSize()!.width <= 900) {
    await expect(ribbon).toBeHidden()
    return
  }
  await expect(ribbon).toBeVisible()
  const edges = await ribbon.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    return {
      left: rect.left,
      right: rect.right,
      viewport: document.documentElement.clientWidth,
    }
  })
  expect(edges.left).toBeLessThanOrEqual(1)
  expect(edges.right).toBeGreaterThanOrEqual(edges.viewport - 1)
  const positions = await page.evaluate(async () => {
    await document.fonts.ready
    const grid = document.querySelector('.pb-walk-grid')!
    const ribbon = document.querySelector('.pb-walk-ribbon')!
    const phone = document.querySelector('.pb-walk-sticky')!
    const steps = [...document.querySelectorAll('.pb-step')]
    const gridBox = grid.getBoundingClientRect()
    const top = parseFloat(getComputedStyle(ribbon).top)
    const start = gridBox.top + scrollY - top
    const end = start + gridBox.height - ribbon.getBoundingClientRect().height
    const measure = async (y: number) => {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      )
      return {
        ribbonTop: ribbon.getBoundingClientRect().top,
        phoneTop: phone.getBoundingClientRect().top,
        screen: phone.querySelector('.pb-screen-active')?.getAttribute('data-screen'),
      }
    }
    const middle = []
    for (const step of steps) {
      const rect = step.getBoundingClientRect()
      const center = rect.top + scrollY + rect.height / 2 - innerHeight / 2
      middle.push(await measure(Math.max(start + 2, Math.min(end - 2, center))))
    }
    return { middle, released: await measure(end + 120) }
  })
  for (const item of positions.middle) {
    expect(Math.abs(item.ribbonTop - item.phoneTop)).toBeLessThan(2)
    expect(Math.abs(item.ribbonTop - positions.middle[0].ribbonTop)).toBeLessThan(2)
  }
  expect(positions.middle.map((item) => item.screen)).toEqual([
    'home',
    'redeem-filled',
    'confirmation',
  ])
  expect(positions.released.ribbonTop).toBeLessThan(positions.middle[0].ribbonTop - 90)
  expect(
    Math.abs(positions.released.ribbonTop - positions.released.phoneTop),
  ).toBeLessThan(2)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(ribbon).toBeHidden()
})

test('mobile legal and support documents have readable single-column spacing', async ({
  page,
}) => {
  test.skip(page.viewportSize()!.width > 900, 'Mobile document layout')
  for (const route of ['/privacy', '/terms', '/support', '/delete-account']) {
    await page.goto(route)
    const result = await page.evaluate(() => {
      const main = document.querySelector('.privacy-main')!
      const box = main.getBoundingClientRect()
      const sections = [...main.querySelectorAll('.privacy-content section')]
      return {
        margin: box.left,
        overflow:
          document.documentElement.scrollWidth - document.documentElement.clientWidth,
        sections: sections.map((section) => ({
          direction: getComputedStyle(section).flexDirection,
          padding: parseFloat(getComputedStyle(section).paddingTop),
        })),
        paragraphs: [...main.querySelectorAll('.privacy-content p')].map((p) => ({
          font: parseFloat(getComputedStyle(p).fontSize),
          line: parseFloat(getComputedStyle(p).lineHeight),
        })),
      }
    })
    expect(result.overflow, route).toBe(0)
    expect(result.margin, route).toBeGreaterThanOrEqual(19)
    for (const section of result.sections) {
      expect(section.direction, route).toBe('column')
      expect(section.padding, route).toBeGreaterThanOrEqual(24)
    }
    for (const paragraph of result.paragraphs) {
      expect(paragraph.font, route).toBeGreaterThanOrEqual(16)
      expect(paragraph.line / paragraph.font, route).toBeGreaterThanOrEqual(1.6)
    }
  }
})

test('capture every public route for visual regression review', async ({
  page,
}, testInfo) => {
  test.skip(!process.env.CAPTURE_VISUALS, 'Opt in to full-page screenshot artifacts')
  test.setTimeout(180_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const route of [...routes, '/download']) {
    await page.goto(route)
    await page.evaluate(() => document.fonts.ready)
    await page.locator('img[loading="lazy"]').evaluateAll((images) => {
      images.forEach((img) => img.setAttribute('loading', 'eager'))
    })
    await page.evaluate(() =>
      Promise.all([...document.images].map((img) => img.decode().catch(() => {}))),
    )
    await page.screenshot({
      path: testInfo.outputPath(
        (route === '/' ? 'home' : route.slice(1).replaceAll('/', '-')) + '.png',
      ),
      fullPage: true,
      animations: 'disabled',
    })
  }
})
