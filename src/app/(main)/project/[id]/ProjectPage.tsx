import './style.css'

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FiArrowLeft, FiArrowUpRight } from 'react-icons/fi'

import { caseImages, type IProject, ProjectGrid, ProjectLink } from '@/entities/main/project'
import { projectsContent } from '@/features/main/portfolio-content'
import {
  type ILocaleProps,
  IMAGE_PIXEL_RATIO,
  localPath,
  PROJECT_IMAGE_SIZES,
  PROJECT_IMAGES_DIR,
  PROJECT_IMAGES_URL,
  type TLocale,
} from '@/shared/config'
import { messages } from '@/shared/i18n'
import { BtnGitHub } from '@/shared/ui/main'
import { ContactCta } from '@/widgets/main/contact-cta'

import { pageMetadata } from '../../pageMetadata'
import { AdminShowcase } from './AdminShowcase'
import { CaseGallery } from './Screenshot'
import type { IProjectPageProps } from './types'

export function projectParams() {
  return projectsContent()
    .getProjects()
    .map(project => ({ id: String(project.id) }))
}

const buildDescription = (project: IProject, locale: TLocale): string => {
  const t = messages[locale]
  const tools = project.tools.length ? ` ${t.tools}: ${project.tools.join(', ')}.` : ''
  const libraries = project.libraries?.length ? ` ${t.libraries}: ${project.libraries.join(', ')}.` : ''

  return `${project.description} ${t.stack}: ${project.stack}.${tools}${libraries}`.trim()
}

export async function projectMetadata({ params }: IProjectPageProps, locale: TLocale): Promise<Metadata> {
  const { id } = await params

  const project = projectsContent(locale).getProjectById(id)

  if (!project) {
    return { title: messages[locale].missing }
  }

  const path = `/project/${id}/`
  const description = buildDescription(project, locale)

  const cover = project.image?.main ?? project.image?.preview

  const size = project.image?.main ? PROJECT_IMAGE_SIZES.main : PROJECT_IMAGE_SIZES.preview

  return pageMetadata({
    locale,
    title: project.title,
    description,
    path,
    type: 'article',
    image: cover
      ? {
          url: `/${PROJECT_IMAGES_DIR}/${cover}`,
          width: size.width * IMAGE_PIXEL_RATIO,
          height: size.height * IMAGE_PIXEL_RATIO,
          alt: project.title,
        }
      : undefined,
  })
}

const getDisplayUrl = (url: string): string => {
  try {
    const { host, pathname } = new URL(url)

    return host + pathname.replace(/\/$/, '')
  } catch {
    return url
  }
}

const OTHER_PROJECTS_COUNT = 3

const PLATFORM_STACKS = new Set(['macOS', 'Android'])

const getOtherProjects = (project: IProject, locale: TLocale): IProject[] => {
  const projects = projectsContent(locale).getProjects()
  const index = projects.findIndex(item => String(item.id) === String(project.id))

  return projects
    .slice(index + 1)
    .concat(projects.slice(0, index))
    .slice(0, OTHER_PROJECTS_COUNT)
}

export async function ProjectPage({ params, locale }: IProjectPageProps & ILocaleProps) {
  const t = messages[locale]
  const { id } = await params

  const project = projectsContent(locale).getProjectById(id)

  if (!project) {
    notFound()
  }

  const cover = project.image?.main ?? project.image?.preview
  const tools = project.tools.filter(tool => tool !== project.stack)
  const otherProjects = getOtherProjects(project, locale)
  const showAdmin = id === 'portfolio'

  return (
    <main id="main">
      <div className="section">
        <div className="container">
          <ProjectLink href={localPath(locale, '/projects/')} className="project-page__back">
            <FiArrowLeft aria-hidden />
            {t.allProjects}
          </ProjectLink>

          <article className="project-page">
            <header className="project-page__info">
              <h1 className="project-page__title">{project.title}</h1>

              {project.description && <p className="project-page__lead">{project.description}</p>}

              <dl className="project-page__facts">
                {project.stack && (
                  <div>
                    <dt>{PLATFORM_STACKS.has(project.stack) ? t.platform : t.stack}</dt>
                    <dd>{project.stack}</dd>
                  </div>
                )}
                {tools.length > 0 && (
                  <div>
                    <dt>{t.tools}</dt>
                    <dd>{tools.join(', ')}</dd>
                  </div>
                )}
                {project.libraries && project.libraries.length > 0 && (
                  <div>
                    <dt>{t.libraries}</dt>
                    <dd>{project.libraries.join(', ')}</dd>
                  </div>
                )}
              </dl>

              {(showAdmin || project.links.preview || project.links.gitHub) && (
                <div className="project-page__actions">
                  {showAdmin && (
                    <a className="btn" href="#admin-demo">
                      {t.viewAdmin}
                    </a>
                  )}
                  {project.links.preview && (
                    <a className="btn" href={project.links.preview} target="_blank" rel="noopener noreferrer">
                      {t.visit}
                      <FiArrowUpRight aria-hidden />
                    </a>
                  )}
                  {project.links.gitHub && (
                    <BtnGitHub
                      label={t.code}
                      gitHubLink={project.links.gitHub}
                      primary={!showAdmin && !project.links.preview}
                    />
                  )}
                </div>
              )}
            </header>

            {cover && (
              <figure className={project.links.preview ? 'browser' : 'browser browser--plain'}>
                {project.links.preview && (
                  <div className="browser__bar" aria-hidden>
                    <span className="browser__dots">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="browser__url">{getDisplayUrl(project.links.preview)}</span>
                  </div>
                )}
                <img
                  srcSet={
                    project.image?.preview && project.image.main
                      ? `${PROJECT_IMAGES_URL + project.image.preview} 800w, ${PROJECT_IMAGES_URL + cover} 1600w`
                      : undefined
                  }
                  sizes="(max-width: 960px) calc(100vw - 32px), 650px"
                  src={PROJECT_IMAGES_URL + cover}
                  alt={`${t.screenshot}: ${project.title}`}
                  width={PROJECT_IMAGE_SIZES.main.width}
                  height={PROJECT_IMAGE_SIZES.main.height}
                  className="browser__img"
                  fetchPriority="high"
                />
              </figure>
            )}
          </article>

          {project.blocks?.map((block, index) => (
            <section className="project-case" key={index}>
              <h2>{block.title}</h2>
              <div>
                <p>{block.text}</p>
                <CaseGallery title={block.title} images={caseImages(block)} />
              </div>
            </section>
          ))}

          {showAdmin && <AdminShowcase />}

          {otherProjects.length > 0 && (
            <section className="project-more" aria-labelledby="project-more-title">
              <h2 id="project-more-title" className="project-more__title">
                {t.more}
              </h2>

              <ProjectGrid locale={locale} projects={otherProjects} trio />
            </section>
          )}
        </div>
      </div>

      <section className="section section--cta" id="contact">
        <div className="container">
          <ContactCta locale={locale} />
        </div>
      </section>
    </main>
  )
}
