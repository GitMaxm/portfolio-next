import { FiChevronRight } from 'react-icons/fi'

import styles from './index.module.scss'

interface IEnglishFieldsProps {
  kind: 'project' | 'skill' | 'block'
  title: string
  text: string
  onTitleChange: (value: string) => void
  onTextChange: (value: string) => void
}

export const EnglishFields = ({ kind, title, text, onTitleChange, onTextChange }: IEnglishFieldsProps) => {
  const block = kind === 'block'
  const translated = Boolean(title.trim() || text.trim())

  return (
    <details className={styles.translation}>
      <summary>
        <FiChevronRight aria-hidden />
        Английская версия
        <span>{translated ? 'Есть перевод' : 'Необязательно'}</span>
      </summary>
      <div className={styles.inputs}>
        <p>Если оставить поле пустым, на сайте будет русский текст.</p>
        <label>
          {block ? 'Заголовок на английском' : 'Название на английском'}
          <input
            lang="en"
            name={block ? undefined : kind === 'skill' ? 'nameEn' : 'titleEn'}
            value={title}
            onChange={event => onTitleChange(event.target.value)}
          />
        </label>
        <label>
          {block ? 'Текст на английском' : 'Описание на английском'}
          <textarea
            lang="en"
            name={block ? undefined : 'descriptionEn'}
            value={text}
            onChange={event => onTextChange(event.target.value)}
          />
        </label>
      </div>
    </details>
  )
}
