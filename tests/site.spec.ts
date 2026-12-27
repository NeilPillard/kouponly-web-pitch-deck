import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const routes = [
  '/',
  '/students',
  '/brands',
  '/community',
  '/founders',
  '/careers',
  '/contact',
  '/support',
  '/privacy',
  '/terms',
  '/delete-account',
]
test('all public pages are accessible and responsive', async ({ page }) => {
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
    expect(
      results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
      route,
    ).toEqual([])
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
    page.getByRole('link', { name: '@kouponly', exact: true }),
  ).toHaveAttribute('href', 'https://www.instagram.com/kouponly/')
  await expect(
    page.getByRole('link', { name: '@kouponly.in', exact: true }),
  ).toHaveAttribute('href', 'https://www.instagram.com/kouponly.in/')
  await expect(page.getByRole('link', { name: 'Join WhatsApp' })).toHaveAttribute(
    'href',
    /^https:\/\/chat\.whatsapp\.com\//,
  )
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
  await page.getByLabel('Business category').selectOption('Food & cafés')
  await page
    .getByLabel('Tell us about your business and proposed offers')
    .fill('Synthetic QA application only')
  await page.getByRole('button', { name: 'Submit application' }).click()
  await expect(page.getByRole('status')).toContainText('No email was sent')
  await page.goto('/contact')
  await page.getByLabel('Your name').fill('Local test')
  await page.getByLabel('Email address').fill('test@example.invalid')
  await page.getByLabel('How can we help?').fill('Synthetic QA enquiry only')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByRole('status')).toContainText('No email was sent')
})
test('legacy links redirect', async ({ page }) => {
  for (const [old, target] of [
    ['/for-businesses', '/brands'],
    ['/team', '/founders'],
    ['/blog', '/community'],
    ['/partner-with-us', '/brands#apply'],
    ['/events', '/community#events'],
    ['/workshops', '/students#grow'],
    ['/ugc-marketing', '/brands#campaigns'],
  ]) {
    await page.goto(old)
    await expect(page).toHaveURL(new RegExp(target + '$'))
  }
})
