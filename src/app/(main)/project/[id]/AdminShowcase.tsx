'use client'

import Image from 'next/image'
import { useState } from 'react'
import { FiChevronRight } from 'react-icons/fi'

import { messages } from '@/shared/i18n'
import { useLocale } from '@/shared/ui/main'

import styles from './AdminShowcase.module.css'
import cover from './screens/cover.webp'
import editing from './screens/editing.webp'
import history from './screens/history.webp'
import selection from './screens/selection.webp'
import { Screenshot } from './Screenshot'

const images = [selection, editing, cover, history]

export const AdminShowcase = () => {
  const t = messages[useLocale()]
  const screens = t.screens.map((screen, i) => ({ ...screen, image: images[i] }))
  const [selected, setSelected] = useState(0)
  const [requested, setRequested] = useState(0)
  const [loaded, setLoaded] = useState<number[]>([])
  const screen = screens[selected]

  return (
    <section id="admin-demo" className={styles.demo} aria-labelledby="admin-title">
      <h2 id="admin-title">{t.adminTitle}</h2>
      <p className={styles.intro}>{t.adminIntro}</p>

      <div className={styles.gallery}>
        <div className={styles.options} role="group" aria-label={t.adminScreens}>
          {screens.map(({ title, text }, index) => (
            <button
              type="button"
              key={title}
              aria-label={title}
              aria-pressed={selected === index}
              aria-controls="admin-screen"
              onClick={() => {
                setRequested(index)
                if (loaded.includes(index)) {
                  setSelected(index)
                }
              }}
            >
              <span className={styles.label}>
                {title}
                <FiChevronRight aria-hidden />
              </span>
              <span className={styles.description} aria-hidden={selected !== index}>
                <small>{text}</small>
              </span>
            </button>
          ))}
        </div>
        <div className={styles.mobileText} aria-live="polite">
          {screens.map(({ title, text }, index) => (
            <p key={title} className={styles.description} aria-hidden={selected !== index}>
              <span>{text}</span>
            </p>
          ))}
        </div>

        <Screenshot id="admin-screen" fullSrc={screen.image.src} title={screen.title}>
          <span className={styles.slides} style={{ aspectRatio: screen.image.width / screen.image.height }}>
            {screens.map(
              ({ image, alt }, index) =>
                (index === requested || index === selected || loaded.includes(index)) && (
                  <Image
                    key={image.src}
                    src={image}
                    alt={alt}
                    aria-hidden={selected !== index}
                    loading={index === requested && index !== selected ? 'eager' : 'lazy'}
                    onLoad={() => {
                      setLoaded(previous => (previous.includes(index) ? previous : [...previous, index]))
                      if (index === requested) {
                        setSelected(index)
                      }
                    }}
                  />
                ),
            )}
          </span>
        </Screenshot>
      </div>

      <div className={styles.result}>
        <h3>{t.publish}</h3>
        <p>{t.publishText}</p>
      </div>
    </section>
  )
}
