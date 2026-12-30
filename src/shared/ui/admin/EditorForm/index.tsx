import type { FormEvent, ReactNode } from 'react'

import { Button } from '../Button'
import { FormField } from '../FormField'
import styles from './index.module.scss'

interface IEditorFormProps {
  isCreate: boolean
  isSubmitting: boolean
  children: ReactNode
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
  onInput: () => void
  recordId?: string | number
  submitDisabled?: boolean
}

export const EditorForm = ({
  isCreate,
  isSubmitting,
  children,
  onSubmit,
  onCancel,
  onInput,
  recordId,
  submitDisabled,
}: IEditorFormProps) => {
  const submitLabel = isCreate ? 'Создать' : 'Сохранить'
  const pendingLabel = isCreate ? 'Создание…' : 'Сохранение…'

  return (
    <form
      className={styles.form}
      onSubmit={onSubmit}
      onInput={onInput}
      aria-busy={isSubmitting}
      inert={isSubmitting}
    >
      {!isCreate && (
        <FormField label="ID">
          <span className={styles.idDisplay}>{recordId}</span>
        </FormField>
      )}

      {children}

      <div className={styles.actions}>
        <Button type="submit" disabled={isSubmitting || submitDisabled}>
          {isSubmitting ? pendingLabel : submitLabel}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Отмена
        </Button>
      </div>
    </form>
  )
}
