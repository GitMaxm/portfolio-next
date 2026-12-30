import './styles/main.scss'

import type { Viewport } from 'next'
import type { ReactNode } from 'react'

import { CONTACTS, type ILocaleProps, localPath, SITE_URL } from '@/shared/config'
import { messages } from '@/shared/i18n'
import { LocaleProvider, THEME_INIT_SCRIPT } from '@/shared/ui/main'
import { Footer } from '@/widgets/main/footer'
import { NavBar } from '@/widgets/main/navbar'

import Document from '../Document'

export const viewport: Viewport = {
  themeColor: '#5c62ec',
  width: 'device-width',
  initialScale: 1,
}

export function PublicLayout({ children, locale }: ILocaleProps & { children: ReactNode }) {
  const t = messages[locale]
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: t.name,
    jobTitle: t.role,
    description: t.homeDescription,
    url: SITE_URL + localPath(locale, '/'),
    image: `${SITE_URL}/img/about/me.webp`,
    email: CONTACTS.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: t.city,
      addressCountry: 'RU',
    },
    sameAs: [CONTACTS.gitHubLink, CONTACTS.telegramLink],
    knowsAbout: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'SCSS', 'Web Components'],
  }

  return (
    <Document locale={locale}>
      <LocaleProvider value={locale}>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />

        <a href="#main" className="skip-link">
          {t.skip}
        </a>

        <NavBar switchable />
        {children}
        <Footer locale={locale} />
      </LocaleProvider>
    </Document>
  )
}
