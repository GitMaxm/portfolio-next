import './style.css'

import { SOCIAL_LINKS } from '@/shared/config'

export const SocialLinks = ({ label }: { label: string }) => {
  return (
    <ul className="social">
      {SOCIAL_LINKS.map(({ title, url, icon }) => (
        <li className="social__item" key={title}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} ${title}`}
            className="social-link"
          >
            {icon}
          </a>
        </li>
      ))}
    </ul>
  )
}
