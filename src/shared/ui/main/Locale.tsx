'use client'

import { createContext, useContext } from 'react'

import type { TLocale } from '@/shared/config'

const Locale = createContext<TLocale>('ru')
export const LocaleProvider = Locale.Provider
export const useLocale = () => useContext(Locale)
