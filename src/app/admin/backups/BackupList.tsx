'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { apiClient } from '@/shared/api'
import { CONTENT_API_URL } from '@/shared/config'
import { showWriteError, swalConfirm, swalSuccess } from '@/shared/lib'
import { Button, StatusPanel } from '@/shared/ui/admin'

import styles from './backups.module.scss'
import type { IBackupListProps } from './types'

const date = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'medium',
  timeStyle: 'medium',
  timeZone: 'Europe/Moscow',
})

export const BackupList = ({ entries, version }: IBackupListProps) => {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)

  const restore = async (id: string, created: number) => {
    const result = await swalConfirm(
      'Восстановить весь контент?',
      `Версия за ${date.format(created)} МСК заменит текущие данные. Перед этим создадим копию для отмены.`,
      'Восстановить',
    )

    if (!result.isConfirmed) {
      return
    }

    setBusy(id)
    try {
      await apiClient.post(`${CONTENT_API_URL}/backups/${id}`, {}, { headers: { 'If-Match': version } })
      router.refresh()
      await swalSuccess('Контент восстановлен')
    } catch (error) {
      await showWriteError(error, 'Не удалось восстановить копию. Проверьте файлы и доступность json-server.')
    } finally {
      setBusy(null)
    }
  }

  if (!entries.length) {
    return (
      <StatusPanel title="Копий пока нет" description="Первая появится при сохранении изменений в админке." />
    )
  }

  return (
    <ul className={styles.list}>
      {entries.map(({ id, action, created, projects, skills, incomplete }) => (
        <li key={id}>
          <div>
            <time dateTime={new Date(created).toISOString()}>{date.format(created)} МСК</time>
            <h2>{action}</h2>
            <p>
              Проектов: {projects}, навыков: {skills}
            </p>
            {incomplete && <p>Копия неполная. Для восстановления выберите другую версию.</p>}
          </div>
          <Button
            variant="secondary"
            disabled={busy !== null || incomplete}
            onClick={() => restore(id, created)}
          >
            {busy === id ? 'Восстановление…' : 'Восстановить'}
          </Button>
        </li>
      ))}
    </ul>
  )
}
