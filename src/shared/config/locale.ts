export type TLocale = 'ru' | 'en'
export interface ILocaleProps {
  locale: TLocale
}

export const localPath = (locale: TLocale, path: string) =>
  locale === 'en' && !path.startsWith('/admin/') ? '/en' + path : path
