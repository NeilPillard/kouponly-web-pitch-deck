export const conversionEvents = [
  'download_click',
  'instagram_main_click',
  'instagram_india_click',
  'whatsapp_click',
  'vendor_apply_click',
  'contact_click',
  'email_click',
  'vendor_submitted',
  'enquiry_submitted',
] as const
export type ConversionEvent = (typeof conversionEvents)[number]
export const publicEvents = conversionEvents.slice(0, 7)
export const contactEmail = 'info@kouponly.in'
export function parseEnquiry(value: unknown) {
  if (!value || typeof value !== 'object') return null
  const data = value as Record<string, unknown>
  const read = (key: string, max: number) =>
    typeof data[key] === 'string' && data[key].length <= max ? data[key].trim() : ''
  const kind = read('kind', 20)
  const name = read('name', 100)
  const email = read('email', 254)
  const business = read('business', 160)
  const city = read('city', 120)
  const phone = read('phone', 40)
  const category = read('category', 100)
  const website = read('website', 400)
  const message = read('message', 2000)
  const token = read('token', 2048)
  if (
    data.honeypot ||
    !['vendor', 'general'].includes(kind) ||
    !name ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !message ||
    (kind === 'vendor' && (!business || !city || !phone || !category))
  )
    return null
  return { kind, name, email, business, city, phone, category, website, message, token }
}
export type Enquiry = NonNullable<ReturnType<typeof parseEnquiry>>
export function emailContent(enquiry: Enquiry) {
  const vendor = enquiry.kind === 'vendor'
  return {
    subject: vendor ? 'New Kouponly vendor application' : 'New Kouponly website enquiry',
    text: [
      `Name: ${enquiry.name}`,
      `Email: ${enquiry.email}`,
      ...(vendor
        ? [
            `Business: ${enquiry.business}`,
            `City: ${enquiry.city}`,
            `Phone: ${enquiry.phone}`,
            `Category: ${enquiry.category}`,
            `Website / Instagram: ${enquiry.website || 'Not provided'}`,
          ]
        : []),
      '',
      enquiry.message,
    ].join('\n'),
  }
}
export function track(event: ConversionEvent) {
  if (typeof window === 'undefined') return
  const body = JSON.stringify({ event })
  if (
    typeof navigator.sendBeacon === 'function' &&
    navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))
  )
    return
  void fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {})
}
