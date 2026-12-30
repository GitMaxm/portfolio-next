import type { ReactNode } from 'react'

import { PublicLayout } from '../(main)/PublicLayout'
export { viewport } from '../(main)/PublicLayout'
export { metadata } from '../Document'
export default function Layout({ children }: { children: ReactNode }) {
  return <PublicLayout locale="en">{children}</PublicLayout>
}
