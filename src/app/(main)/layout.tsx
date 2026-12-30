import type { ReactNode } from 'react'

import { PublicLayout } from './PublicLayout'
export { metadata } from '../Document'
export { viewport } from './PublicLayout'
export default function Layout({ children }: { children: ReactNode }) {
  return <PublicLayout locale="ru">{children}</PublicLayout>
}
