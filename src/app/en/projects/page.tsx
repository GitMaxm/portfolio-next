import { projectsMetadata, ProjectsPage } from '../../(main)/projects/ProjectsPage'
export const metadata = projectsMetadata('en')
export default function Page() {
  return <ProjectsPage locale="en" />
}
