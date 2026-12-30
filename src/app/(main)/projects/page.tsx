import { projectsMetadata, ProjectsPage } from './ProjectsPage'
export const metadata = projectsMetadata('ru')
export default function Page() {
  return <ProjectsPage locale="ru" />
}
