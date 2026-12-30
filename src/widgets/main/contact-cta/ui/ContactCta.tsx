import './style.css'

import { FiSend } from 'react-icons/fi'

import type { ILocaleProps } from '@/shared/config'
import { CONTACTS } from '@/shared/config'
import { messages } from '@/shared/i18n'
import { CopyButton } from '@/shared/ui/main'

export const ContactCta = ({ locale }: ILocaleProps) => {
  const t = messages[locale]
  return (
    <div className="contact-cta">
      <div className="contact-cta__text">
        <h2 className="contact-cta__title">{t.cta}</h2>
        <p className="contact-cta__lead">{t.ctaText}</p>
      </div>

      <div className="contact-cta__actions">
        <a
          className="btn contact-cta__primary"
          href={CONTACTS.telegramLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          <FiSend aria-hidden="true" />
          {t.telegram}
        </a>

        <div className="contact-cta__email">
          <a className="link" href={CONTACTS.emailLink}>
            {CONTACTS.email}
          </a>
          <CopyButton value={CONTACTS.email} label={t.copy} />
        </div>
      </div>
    </div>
  )
}
