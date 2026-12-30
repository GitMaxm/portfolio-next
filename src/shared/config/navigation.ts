import { messages } from '@/shared/i18n'
import type { INavigationLink } from '@/shared/model'

import type { TLocale } from './locale'

export const getNavigation = (locale: TLocale): INavigationLink[] => {
  const nav = messages[locale].navigation
  const links: INavigationLink[] = [
    { href: '/', ...nav.home },
    { href: '/projects/', ...nav.projects, activePrefixes: ['/project/'] },
    { href: '/contacts/', ...nav.contacts },
  ]
  if (process.env.NODE_ENV === 'development') {
    links.push({ href: '/admin/', ...nav.admin, devOnly: true })
  }
  return links
}

export const ADMIN_NAV_LINKS: INavigationLink[] = [
  { href: '/admin/', label: 'Обзор', title: 'Сводка по контенту' },
  { href: '/admin/projects/', label: 'Проекты', title: 'Управление проектами' },
  { href: '/admin/skills/', label: 'Навыки', title: 'Управление навыками' },
  { href: '/admin/backups/', label: 'Резервные копии', title: 'Восстановление контента' },
]
