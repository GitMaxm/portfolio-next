import './index.css'

import Link from 'next/link'
import { FiArrowRight } from 'react-icons/fi'

import type { ILocaleProps } from '@/shared/config'
import { assetPath, CONTACTS, localPath } from '@/shared/config'
import { messages } from '@/shared/i18n'
import { SectionHead } from '@/shared/ui/main'

export const About = ({ locale }: ILocaleProps) => {
  const t = messages[locale]
  return (
    <div className="about">
      <SectionHead title={t.about} />

      <div className="about-box">
        <figure className="about-card">
          <img
            src={assetPath('/img/about/me.webp')}
            srcSet={
              process.env.NODE_ENV === 'production'
                ? `${assetPath('/img/about/me-small.webp')} 256w, ${assetPath('/img/about/me.webp')} 480w`
                : undefined
            }
            sizes="(max-width: 900px) 128px, 280px"
            loading="lazy"
            decoding="async"
            alt={t.homeTitle}
            className="about-img"
            width={260}
            height={325}
          />

          <figcaption className="about-card__caption">
            <span className="about-card__name">{t.name}</span>
            <span className="about-card__role">{t.role}</span>
            <span className="about-card__place">{t.location}</span>
          </figcaption>

          <div className="about-card__links">
            <a className="link" href={CONTACTS.telegramLink} target="_blank" rel="noopener noreferrer">
              Telegram
            </a>
            <a className="link" href={CONTACTS.emailLink}>
              {CONTACTS.email}
            </a>
            <a className="link" href={CONTACTS.resumeLink} target="_blank" rel="noopener noreferrer">
              {t.resume}
            </a>
          </div>
        </figure>

        <div className="about-body">
          <div className="about-text">
            <p>
              {t.bio.intro} <span className="accent">{t.bio.experience}</span> {t.bio.background}
            </p>
            <p>{t.bio.design}</p>
            <p>
              {t.bio.workWith} <span className="accent">{t.bio.stack}</span>
              {t.bio.development}
            </p>
            <p>
              {t.bio.availability}{' '}
              <a className="link" href="#contact">
                {t.write}
              </a>
              {t.bio.invitation}
            </p>
          </div>

          <aside className="about-note">
            <h3 className="about-note__title">{t.siteNote}</h3>
            <p>{t.siteText}</p>
            <Link
              href={localPath(locale, '/project/portfolio/')}
              className="link link--arrow about-note__link"
            >
              {t.how}
              <FiArrowRight aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </div>
    </div>
  )
}
