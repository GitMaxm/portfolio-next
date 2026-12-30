import './style.css'

import { CONTACTS, type ILocaleProps, type TLocale } from '@/shared/config'
import { messages } from '@/shared/i18n'
import { CopyButton, SectionHead } from '@/shared/ui/main'

import { pageMetadata } from '../pageMetadata'

export const contactsMetadata = (locale: TLocale) =>
  pageMetadata({
    locale,
    title: messages[locale].contacts,
    description: messages[locale].contactsMeta,
    path: '/contacts/',
  })

const [emailLocal, emailDomain] = CONTACTS.email.split('@')
const [gitHubHost, gitHubUser] = CONTACTS.gitHubLink.replace('https://', '').split('/')

export const Contacts = ({ locale }: ILocaleProps) => {
  const t = messages[locale]
  return (
    <main id="main" className="section">
      <div className="container">
        <SectionHead as="h1" title={t.contacts}>
          {t.contactIntro}
        </SectionHead>

        <ul className="contacts">
          <li className="contact-card">
            <span className="contact-card__path">Telegram</span>
            <a
              className="contact-card__value"
              href={CONTACTS.telegramLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              {CONTACTS.telegram}
            </a>
            <span className="contact-card__hint">{t.fast}</span>
          </li>

          <li className="contact-card">
            <span className="contact-card__path">{t.email}</span>
            <div className="contact-card__row">
              <a className="contact-card__value" href={CONTACTS.emailLink}>
                {emailLocal}
                <wbr />@{emailDomain}
              </a>
              <CopyButton value={CONTACTS.email} label={t.copy} />
            </div>
            <span className="contact-card__hint">{t.attachments}</span>
          </li>

          <li className="contact-card">
            <span className="contact-card__path">GitHub</span>
            <a
              className="contact-card__value"
              href={CONTACTS.gitHubLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              {gitHubHost}/<wbr />
              {gitHubUser}
            </a>
            <span className="contact-card__hint">{t.repo}</span>
          </li>

          <li className="contact-card">
            <span className="contact-card__path">{t.cityLabel}</span>
            <span className="contact-card__value">{t.location}</span>
            <span className="contact-card__hint">{t.zone}</span>
          </li>
        </ul>
      </div>
    </main>
  )
}
