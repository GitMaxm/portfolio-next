'use client'

import Image from 'next/image'
import { useState } from 'react'
import { FiChevronRight } from 'react-icons/fi'

import styles from './AdminShowcase.module.css'
import cover from './screens/cover.webp'
import editing from './screens/editing.webp'
import history from './screens/history.webp'
import selection from './screens/selection.webp'
import { Screenshot } from './Screenshot'

const screens = [
  {
    title: 'Подборка на главной',
    text: 'Выбираю до трёх работ и меняю их порядок. Так я могу показать заказчику самые близкие к его задаче проекты.',
    image: selection,
    alt: 'Три выбранные работы с кнопками перестановки и список остальных проектов',
  },
  {
    title: 'Редактор проекта',
    text: 'Пока заполняю форму, вижу карточку такой, какой она будет в каталоге. Для предпросмотра использую тот же компонент React.',
    image: editing,
    alt: 'Форма проекта SneakMax слева и предпросмотр карточки справа',
  },
  {
    title: 'Обложка по ссылке',
    text: 'Вставляю ссылку на сайт. Playwright открывает его в Chrome и делает снимок. При сохранении Sharp готовит две версии WebP для каталога и страницы проекта.',
    image: cover,
    alt: 'Поле обложки, кнопка съёмки скриншота и карточка с новой картинкой',
  },
  {
    title: 'Резервные копии',
    text: 'Перед сохранением админка делает копию данных и обложек. Если случайно удалю проект, могу вернуть контент к одной из пяти последних версий.',
    image: history,
    alt: 'История изменений с датами, названиями записей и кнопками восстановления',
  },
]

export const AdminShowcase = () => {
  const [selected, setSelected] = useState(0)
  const [requested, setRequested] = useState(0)
  const [loaded, setLoaded] = useState<number[]>([])
  const screen = screens[selected]

  return (
    <section id="admin-demo" className={styles.demo} aria-labelledby="admin-title">
      <h2 id="admin-title">Как я обновляю портфолио</h2>
      <p className={styles.intro}>
        Я хотел добавлять работы без правок в коде и оставить сайт статическим. Поэтому сделал админку,
        которая запускается только на моём компьютере.
      </p>

      <div className={styles.gallery}>
        <div className={styles.options} role="group" aria-label="Экраны админки">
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
        <h3>Как изменения попадают на сайт</h3>
        <p>
          Админка записывает правки в JSON. После отправки изменений в GitHub автоматически запускаются тесты
          и проверка контента. Если потерялась обложка или повторяется ID проекта, публикация останавливается.
          Когда всё в порядке, Next.js собирает страницы для GitHub Pages.
        </p>
      </div>
    </section>
  )
}
