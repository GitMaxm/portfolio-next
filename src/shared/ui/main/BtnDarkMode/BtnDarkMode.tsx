'use client'

import './style.css'

import { assetPath } from '@/shared/config'
import { messages } from '@/shared/i18n'

import { useLocale } from '../Locale'
import { useDarkMode } from './hooks/useDarkMode'

export const BtnDarkMode = () => {
  const t = messages[useLocale()]
  const { isDark, handleDarkModeClick } = useDarkMode()

  return (
    <button
      type="button"
      className="dark-mode-btn"
      onClick={handleDarkModeClick}
      aria-label={t.theme}
      aria-pressed={isDark ?? undefined}
    >
      <img
        src={assetPath('/img/icons/dark-mode/sun.svg')}
        alt=""
        width={16}
        height={16}
        fetchPriority="low"
        className="dark-mode-btn__icon"
      />
      <img
        src={assetPath('/img/icons/dark-mode/moon.svg')}
        alt=""
        width={16}
        height={16}
        fetchPriority="low"
        className="dark-mode-btn__icon"
      />
    </button>
  )
}
