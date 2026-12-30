import type { TLocale } from '@/shared/config'

import en from './en.json'
import ru from './ru.json'

export const messages: Record<TLocale, typeof ru> = { ru, en }
