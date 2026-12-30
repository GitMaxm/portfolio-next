import './style.css'

import Link from 'next/link'
import { FiArrowRight } from 'react-icons/fi'

import { ProjectGrid } from '@/entities/main/project'
import { projectsContent } from '@/features/main/portfolio-content'
import { type ILocaleProps, localPath } from '@/shared/config'
import { messages } from '@/shared/i18n'
import { SectionHead } from '@/shared/ui/main'

export const PreviewProjects = ({ locale }: ILocaleProps) => {
  const t = messages[locale]
  const featuredProjects = projectsContent(locale).getFeatured()

  return (
    <div className="portfolio-preview">
      <SectionHead title={featuredProjects.length ? t.featured : t.projects}>{t.preview}</SectionHead>

      <ProjectGrid locale={locale} projects={featuredProjects} trio />

      <div className="portfolio-preview__more">
        <Link href={localPath(locale, '/projects/')} className="btn btn--more">
          {t.allProjects}
          <FiArrowRight aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
