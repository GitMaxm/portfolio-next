'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { type ReactNode, Suspense } from 'react'

interface IProjectLinkProps {
  href: string
  children: ReactNode
  className?: string
}

const FilteredLink = ({ href, ...props }: IProjectLinkProps) => {
  const stack = useSearchParams().get('stack')?.trim()
  const url = stack ? `${href}?stack=${encodeURIComponent(stack)}` : href

  return <Link href={url} {...props} />
}

export const ProjectLink = (props: IProjectLinkProps) => {
  const pathname = usePathname()
  const link = <Link {...props} />

  if (pathname === '/' || pathname === '/en/') {
    return link
  }

  return (
    <Suspense fallback={link}>
      <FilteredLink {...props} />
    </Suspense>
  )
}
