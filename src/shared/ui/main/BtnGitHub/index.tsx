import './style.css'

import { FiGithub } from 'react-icons/fi'

import type { IBtnGitHubProps } from './types'

export const BtnGitHub = ({ gitHubLink, label, primary = false }: IBtnGitHubProps) => {
  return (
    <a
      href={gitHubLink}
      target="_blank"
      rel="noopener noreferrer"
      className={primary ? 'btn' : 'btn-outline'}
    >
      <FiGithub aria-hidden="true" />
      {label}
    </a>
  )
}
