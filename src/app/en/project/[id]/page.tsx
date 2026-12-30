import { projectMetadata, ProjectPage, projectParams } from '../../../(main)/project/[id]/ProjectPage'
import type { IProjectPageProps } from '../../../(main)/project/[id]/types'
export const dynamicParams = false
export const generateStaticParams = projectParams
export const generateMetadata = (props: IProjectPageProps) => projectMetadata(props, 'en')
export default function Page({ params }: IProjectPageProps) {
  return <ProjectPage locale="en" params={params} />
}
