import './style.css'

import { ProjectGrid } from '@/entities/main/project'
import { messages } from '@/shared/i18n'
import { useLocale } from '@/shared/ui/main'

import type { IProjectsViewProps } from '../model/types'
import { FilterControls } from './FilterControls'

const pluralizeProjects = (count: number, locale: 'ru' | 'en') => {
  const form = new Intl.PluralRules(locale).select(count)
  return messages[locale].projectCount[form === 'one' ? 0 : form === 'few' ? 1 : 2]
}

export const ProjectsView = ({ activeFilter, filters, projects, onFilterClick }: IProjectsViewProps) => {
  const locale = useLocale()
  return (
    <>
      <FilterControls filters={filters} activeFilter={activeFilter} onFilterClick={onFilterClick} />

      <h2 className="projects-count" aria-live="polite">
        {projects.length} {pluralizeProjects(projects.length, locale)}
      </h2>

      <ProjectGrid locale={locale} projects={projects} emptyMessage={messages[locale].empty} />
    </>
  )
}
