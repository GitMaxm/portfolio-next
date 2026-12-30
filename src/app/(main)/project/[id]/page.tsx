import { projectMetadata, ProjectPage, projectParams } from './ProjectPage'
import type { IProjectPageProps } from './types'
export const dynamicParams = false
export const generateStaticParams = projectParams
export const generateMetadata = (props: IProjectPageProps) => projectMetadata(props, 'ru')
export default function Page({ params }: IProjectPageProps) {
  return <ProjectPage locale="ru" params={params} />
}
