import './style.css'

import Link from 'next/link'
import { FiArrowRight } from 'react-icons/fi'

import { ProjectGrid } from '@/entities/main/project'
import { projectsContent } from '@/features/main/portfolio-content'
import { SectionHead } from '@/shared/ui/main'

export const PreviewProjects = () => {
  const featuredProjects = projectsContent.getFeatured()

  return (
    <div className="portfolio-preview">
      <SectionHead title={featuredProjects.length ? 'Избранные проекты' : 'Проекты'}>
        От вёрстки лендингов до приложений на React. На странице каждой работы можно посмотреть стек и
        исходный код.
      </SectionHead>

      <ProjectGrid projects={featuredProjects} trio />

      <div className="portfolio-preview__more">
        <Link href="/projects/" className="btn btn--more">
          Все проекты
          <FiArrowRight aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
