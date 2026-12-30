import './style.css'

import type { ILocaleProps } from '@/shared/config'
import { messages } from '@/shared/i18n'

import background from './header-bg.webp'

export const Header = ({ locale }: ILocaleProps) => {
  const t = messages[locale]
  return (
    <header className="header">
      <link rel="preload" as="image" href={background.src} fetchPriority="high" />
      <div className="container header__wrapper">
        <p className="header__status">
          <span className="header__dot" aria-hidden="true" />
          {t.available}
        </p>

        <h1 className="header__title">
          <strong>
            {t.name}
            <em aria-hidden="true">_</em>
          </strong>
          <span className="visually-hidden">, </span>
          {t.headingRole}
        </h1>

        <p className="header__text">{t.hero}</p>

        <div className="actions">
          <a href="#projects" className="btn">
            {t.seeProjects}
          </a>
          <a href="#contact" className="btn btn--ghost">
            {t.getInTouch}
          </a>
        </div>
      </div>
    </header>
  )
}
