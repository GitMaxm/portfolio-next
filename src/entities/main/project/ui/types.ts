import type { TLocale } from '@/shared/config'

import type { IProject } from '../model/types'

export interface IProjectCardProps {
  project: IProject
  locale?: TLocale
  priority?: boolean
  previewUrl?: string
}
