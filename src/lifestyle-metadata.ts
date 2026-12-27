export const lifestyleMetadata = {
  '/': {
    title: 'Kouponly | Student Discounts & Student Super App India',
    description:
      'Download Kouponly, the free student app for India. Discover meaningful student discounts today, with paid creative campaigns and growth opportunities coming soon.',
  },
  '/students': {
    title: 'Student Discounts & Opportunities in India | Kouponly',
    description:
      'Discover student discounts on food, fitness, beauty and more. Download Kouponly for free and stay connected for future paid campaigns and opportunities.',
  },
  '/brands': {
    title: 'Student Marketing & Vendor Partnerships India | Kouponly',
    description:
      'Reach students in India with Kouponly. List meaningful student offers, explore future creative campaigns, and apply to become a vendor.',
  },
  '/community': {
    title: 'Student Community & Campus Events India | Kouponly',
    description:
      'Join the Kouponly student community on WhatsApp and Instagram. Explore our first community event in Kochi and stay updated on student opportunities.',
  },
  '/careers': {
    title: 'Student Ambassador Opportunities India | Kouponly',
    description:
      'Help build the Kouponly student community on your campus. Learn about student ambassador opportunities in India and express interest by email.',
  },
  '/founders': {
    title: 'About Kouponly | Meet Our Founders',
    description:
      'Meet Neil Jose Pillard and Aazam Thakur, the founders building Kouponly to help students in India save, earn and grow.',
  },
  '/contact': {
    title: 'Contact Kouponly | Enquiries & Partnerships',
    description:
      'Get in touch with Kouponly about student discounts, business partnerships, feedback or general enquiries. Contact our team in India.',
  },
  '/support': {
    title: 'Kouponly Support | Student & Business Help',
    description:
      'Get help with Kouponly accounts, student verification, offers and business enquiries.',
  },
  '/privacy': {
    title: 'Privacy Policy | Kouponly',
    description:
      'Read Kouponly’s privacy policy and learn how personal information is handled.',
  },
  '/terms': {
    title: 'Terms and Conditions | Kouponly',
    description: 'Read the terms and conditions for using Kouponly.',
  },
  '/delete-account': {
    title: 'Delete Your Kouponly Account',
    description: 'Find out how to request deletion of your Kouponly account and data.',
  },
  '/waitlist': {
    title: 'Kouponly Launch Updates',
    description: 'Register for Kouponly launch updates and future opportunities.',
  },
  '/investors': {
    title: 'Kouponly Investor Overview',
    description: 'Company information and investor overview for Kouponly.',
  },
  '/admin': { title: 'Kouponly Admin', description: 'Kouponly administration portal.' },
  '/404': {
    title: 'Page Not Found | Kouponly',
    description: 'This page could not be found.',
  },
} as const
export type PagePath = keyof typeof lifestyleMetadata
export const noIndexPaths: PagePath[] = ['/waitlist', '/investors', '/admin', '/404']
export const redirects: Record<string, string> = {
  '/for-businesses': '/brands',
  '/blog': '/community',
  '/team': '/founders',
  '/partner-with-us': '/brands#apply',
  '/ugc-marketing': '/brands#campaigns',
  '/events': '/community#events',
  '/workshops': '/students#grow',
}
export function canonicalPage(pathname: string): PagePath {
  const path = pathname.replace(/\/$/, '') || '/'
  const redirected = redirects[path]?.split('#')[0] || path
  return Object.hasOwn(lifestyleMetadata, redirected) ? (redirected as PagePath) : '/404'
}
