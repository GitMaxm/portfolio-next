import type { ICaseBlock } from './types'

// Старые резервные копии хранят одиночный снимок в image.
export const caseImages = (block: ICaseBlock): string[] =>
  block.images ?? (block.image ? [block.image] : [])
