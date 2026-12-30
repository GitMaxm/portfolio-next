import type { Metadata } from 'next'

import { localPath, type TLocale } from '@/shared/config'
import { messages } from '@/shared/i18n'

interface IPageMetadata {
  locale: TLocale
  title: string
  description: string
  path: string
  image?: { url: string; width: number; height: number; alt: string }
  type?: 'website' | 'article'
}

export const pageMetadata = ({
  locale,
  title,
  description,
  path,
  image = { url: '/img/og/cover.png', width: 1200, height: 630, alt: messages[locale].name },
  type = 'website',
}: IPageMetadata): Metadata => ({
  title: { absolute: path === '/' ? title : title + ' | ' + messages[locale].name },
  description,
  authors: [{ name: messages[locale].name, url: localPath(locale, '/') }],
  creator: messages[locale].name,
  alternates: {
    canonical: localPath(locale, path),
    languages: { ru: path, en: localPath('en', path), 'x-default': path },
  },
  openGraph: {
    type,
    locale: locale === 'ru' ? 'ru_RU' : 'en_US',
    siteName: messages[locale].name,
    title,
    description,
    url: localPath(locale, path),
    images: [image],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [image],
  },
})
