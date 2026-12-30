import type { IProject } from '../model/types'
import { ProjectCard } from './ProjectCard'

interface IProjectGridProps {
  projects: IProject[]
  trio?: boolean
  emptyMessage?: string
}

export const ProjectGrid = ({ projects, trio, emptyMessage }: IProjectGridProps) => {
  if (!projects.length && !emptyMessage) {
    return null
  }

  return (
    <ul className={trio ? 'projects projects--trio' : 'projects'}>
      {projects.map(project => (
        <ProjectCard key={project.id} project={project} />
      ))}
      {!projects.length && <li className="projects-empty">{emptyMessage}</li>}
    </ul>
  )
}
