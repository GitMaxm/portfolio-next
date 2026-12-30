'use client'

import { type ReactNode, useRef, useState } from 'react'
import { FiMaximize2, FiX } from 'react-icons/fi'

import { assetPath, PROJECT_IMAGES_URL } from '@/shared/config'
import { messages } from '@/shared/i18n'
import { useLocale } from '@/shared/ui/main'

import styles from './AdminShowcase.module.css'

interface IScreenshotProps {
  title: string
  fullSrc: string
  children: ReactNode
  id?: string
}

export const Screenshot = ({ title, children, fullSrc, id }: IScreenshotProps) => {
  const t = messages[useLocale()]
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <figure id={id} className={styles.frame} aria-live="polite">
        <button
          type="button"
          onClick={() => {
            setOpen(true)
            dialog.current?.showModal()
          }}
          aria-haspopup="dialog"
        >
          {children}
          <span>
            <FiMaximize2 aria-hidden />
            {t.zoom}
          </span>
        </button>
      </figure>
      <dialog
        className={styles.viewer}
        ref={dialog}
        onClose={() => setOpen(false)}
        aria-label={title}
        onClick={event => {
          if (event.target === event.currentTarget) {
            dialog.current?.close()
          }
        }}
      >
        <header>
          {title}
          <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()}>
            <FiX aria-hidden />
          </button>
        </header>
        <div key={title} tabIndex={0} role="region" aria-label={t.zoomed}>
          {open && <img src={fullSrc} alt={title} />}
        </div>
      </dialog>
    </>
  )
}

interface ICaseGalleryProps {
  title: string
  images: string[]
}

export const CaseGallery = ({ title, images }: ICaseGalleryProps) => {
  const t = messages[useLocale()]
  const [index, setIndex] = useState(0)

  if (!images.length) {
    return null
  }

  const label = images.length > 1 ? `${title}, ${index + 1} ${t.of} ${images.length}` : title

  return (
    <>
      <Screenshot title={label} fullSrc={PROJECT_IMAGES_URL + images[index]}>
        <img
          src={PROJECT_IMAGES_URL + images[index]}
          srcSet={
            process.env.NODE_ENV === 'production'
              ? `${assetPath('/img/cases/' + images[index])} 768w, ${PROJECT_IMAGES_URL + images[index]} 1280w`
              : undefined
          }
          sizes="(max-width: 900px) calc(100vw - 32px), 740px"
          alt={label}
          loading="lazy"
        />
      </Screenshot>
      {images.length > 1 && (
        <div className={styles.thumbs} role="group" aria-label={`${t.screenshots}. ${title}`}>
          {images.map((image, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={index === i}
              aria-label={`${t.screenshot} ${i + 1} ${t.of} ${images.length}`}
              onClick={() => setIndex(i)}
            >
              <img
                src={
                  process.env.NODE_ENV === 'production'
                    ? assetPath('/img/thumbs/' + image)
                    : PROJECT_IMAGES_URL + image
                }
                alt=""
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </>
  )
}
