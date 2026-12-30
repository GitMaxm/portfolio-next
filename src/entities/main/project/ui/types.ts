import type { IProject } from '../model/types'

export interface IProjectCardProps {
  project: IProject
  priority?: boolean
  previewUrl?: string
}
