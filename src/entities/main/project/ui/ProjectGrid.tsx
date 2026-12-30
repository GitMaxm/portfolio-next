import type { TLocale } from '@/shared/config'

import type { IProject } from '../model/types'
import { ProjectCard } from './ProjectCard'

interface IProjectGridProps {
  locale: TLocale
  projects: IProject[]
  trio?: boolean
  emptyMessage?: string
}

export const ProjectGrid = ({ locale, projects, trio, emptyMessage }: IProjectGridProps) => {
  if (!projects.length && !emptyMessage) {
    return null
  }

  return (
    <ul className={trio ? 'projects projects--trio' : 'projects'}>
      {projects.map((project, index) => (
        <ProjectCard locale={locale} priority={!trio && index === 0} key={project.id} project={project} />
      ))}
      {!projects.length && <li className="projects-empty">{emptyMessage}</li>}
    </ul>
  )
}
