import { projectsContent } from '@/features/main/portfolio-content'
import { FilteredProjectList } from '@/features/main/project-filter'
import { type ILocaleProps, type TLocale } from '@/shared/config'
import { messages } from '@/shared/i18n'
import { SectionHead } from '@/shared/ui/main'

import { pageMetadata } from '../pageMetadata'

export const projectsMetadata = (locale: TLocale) =>
  pageMetadata({
    locale,
    title: messages[locale].projects,
    description: messages[locale].projectsMeta,
    path: '/projects/',
  })

export const ProjectsPage = ({ locale }: ILocaleProps) => {
  const t = messages[locale]
  const projects = projectsContent(locale).getProjects()

  return (
    <main id="main" className="section">
      <div className="container">
        <SectionHead as="h1" title={t.projects}>
          {t.projectsIntro}
        </SectionHead>
        <FilteredProjectList projects={projects} />
      </div>
    </main>
  )
}
