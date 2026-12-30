import type { Metadata } from 'next'
import { Suspense } from 'react'

import { projectsApi } from '@/entities/main/project'
import { ProjectList } from '@/features/admin/project-manager'
import { ButtonLink, PageHeader, TableSkeleton } from '@/shared/ui/admin'

export const metadata: Metadata = { title: 'Проекты' }

/**
 * Загрузку держим в отдельном компоненте: заголовок отдаётся сразу, таблица
 * доезжает следом. Стримить весь сегмент через loading.tsx нельзя — тогда
 * notFound() на соседних страницах вернёт 200 вместо 404.
 */
async function ProjectsData() {
  const [projects, homepage] = await Promise.all([projectsApi.getProjects(), projectsApi.getHomepage()])

  return <ProjectList initialProjects={projects} featuredIds={homepage.projectIds} />
}

export default function AdminProjectsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Контент"
        title="Проекты"
        description="Работы, которые видны на главной и в разделе «Проекты»."
        actions={
          <ButtonLink href="/admin/projects/new/" variant="primary">
            Добавить проект
          </ButtonLink>
        }
      />

      <Suspense fallback={<TableSkeleton />}>
        <ProjectsData />
      </Suspense>
    </>
  )
}
