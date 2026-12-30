import type { Metadata } from 'next'

import { apiClient } from '@/shared/api'
import { CONTENT_API_URL } from '@/shared/config'
import { PageHeader } from '@/shared/ui/admin'

import { BackupList } from './BackupList'
import type { IBackupListProps } from './types'

export const metadata: Metadata = { title: 'Резервные копии' }

export default async function BackupsPage() {
  const backups = await apiClient.get<IBackupListProps>(`${CONTENT_API_URL}/backups/`, { cache: 'no-store' })

  return (
    <>
      <PageHeader
        eyebrow="Контент"
        title="Резервные копии"
        description="Здесь хранятся пять последних версий перед изменениями. Каждая включает проекты, обложки, подборку и навыки."
      />
      <BackupList {...backups} />
    </>
  )
}
