import type { Metadata } from 'next';

import { SITE_NAME } from '@/shared/config';

interface IPageMetadata {
  title: string;
  description: string;
  path: string;
  image?: { url: string; width: number; height: number; alt: string };
  type?: 'website' | 'article';
}

export const pageMetadata = ({
  title,
  description,
  path,
  image = { url: '/img/og/cover.png', width: 1200, height: 630, alt: SITE_NAME },
  type = 'website',
}: IPageMetadata): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    type,
    locale: 'ru_RU',
    siteName: SITE_NAME,
    title,
    description,
    url: path,
    images: [image],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [image],
  },
});
