import './style.css'

import Link from 'next/link'

import type { ILocaleProps } from '@/shared/config'
import { CONTACTS, getNavigation, localPath, SITE_REPO_URL } from '@/shared/config'
import { messages } from '@/shared/i18n'
import { SocialLinks } from '@/shared/ui/main'

export const Footer = ({ locale = 'ru' }: Partial<ILocaleProps>) => {
  const t = messages[locale]
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__wrapper">
          <div className="footer__brand">
            <span className="footer__name">{t.name}</span>
            <span className="footer__role">
              {t.role} · {t.location}
            </span>
          </div>

          <nav className="footer__nav" aria-label={t.footerNav}>
            {getNavigation(locale).map(item => (
              <Link key={item.href} href={localPath(locale, item.href)} title={item.title}>
                {item.label}
              </Link>
            ))}
          </nav>

          <SocialLinks label={t.open} />
        </div>

        <div className="footer__bottom">
          <span>
            © {year} {t.name}
          </span>
          <a href={SITE_REPO_URL} target="_blank" rel="noopener noreferrer">
            {t.source}
          </a>
          <a href={CONTACTS.emailLink}>{CONTACTS.email}</a>
        </div>
      </div>
    </footer>
  )
}
