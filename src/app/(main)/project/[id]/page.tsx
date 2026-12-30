import './style.css'

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FiArrowLeft, FiArrowUpRight } from 'react-icons/fi'

import { caseImages, type IProject, ProjectGrid, ProjectLink } from '@/entities/main/project'
import { projectsContent } from '@/features/main/portfolio-content'
import {
  IMAGE_PIXEL_RATIO,
  PROJECT_IMAGE_SIZES,
  PROJECT_IMAGES_DIR,
  PROJECT_IMAGES_URL,
} from '@/shared/config'
import { BtnGitHub } from '@/shared/ui/main'
import { ContactCta } from '@/widgets/main/contact-cta'

import { pageMetadata } from '../../pageMetadata'
import { AdminShowcase } from './AdminShowcase'
import { CaseGallery } from './Screenshot'
import type { IProjectPageProps } from './types'

export const dynamicParams = false

export function generateStaticParams() {
  return projectsContent.getProjects().map(project => ({ id: String(project.id) }))
}

const buildDescription = (project: IProject): string => {
  const tools = project.tools.length ? ` Инструменты: ${project.tools.join(', ')}.` : ''
  const libraries = project.libraries?.length ? ` Библиотеки: ${project.libraries.join(', ')}.` : ''

  return `${project.description} Стек: ${project.stack}.${tools}${libraries}`.trim()
}

export async function generateMetadata({ params }: IProjectPageProps): Promise<Metadata> {
  const { id } = await params

  const project = projectsContent.getProjectById(id)

  if (!project) {
    return { title: 'Проект не найден' }
  }

  const path = `/project/${id}/`
  const description = buildDescription(project)

  const cover = project.image?.main ?? project.image?.preview

  const size = project.image?.main ? PROJECT_IMAGE_SIZES.main : PROJECT_IMAGE_SIZES.preview

  return pageMetadata({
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

const getOtherProjects = (project: IProject): IProject[] => {
  const projects = projectsContent.getProjects()
  const index = projects.findIndex(item => String(item.id) === String(project.id))

  return projects
    .slice(index + 1)
    .concat(projects.slice(0, index))
    .slice(0, OTHER_PROJECTS_COUNT)
}

export default async function ProjectPage({ params }: IProjectPageProps) {
  const { id } = await params

  const project = projectsContent.getProjectById(id)

  if (!project) {
    notFound()
  }

  const cover = project.image?.main ?? project.image?.preview
  const tools = project.tools.filter(tool => tool !== project.stack)
  const otherProjects = getOtherProjects(project)
  const showAdmin = id === 'portfolio'

  return (
    <main id="main">
      <div className="section">
        <div className="container">
          <ProjectLink href="/projects/" className="project-page__back">
            <FiArrowLeft aria-hidden />
            Все проекты
          </ProjectLink>

          <article className="project-page">
            <header className="project-page__info">
              <h1 className="project-page__title">{project.title}</h1>

              {project.description && <p className="project-page__lead">{project.description}</p>}

              <dl className="project-page__facts">
                {project.stack && (
                  <div>
                    <dt>{PLATFORM_STACKS.has(project.stack) ? 'Платформа' : 'Стек'}</dt>
                    <dd>{project.stack}</dd>
                  </div>
                )}
                {tools.length > 0 && (
                  <div>
                    <dt>Инструменты</dt>
                    <dd>{tools.join(', ')}</dd>
                  </div>
                )}
                {project.libraries && project.libraries.length > 0 && (
                  <div>
                    <dt>Библиотеки</dt>
                    <dd>{project.libraries.join(', ')}</dd>
                  </div>
                )}
              </dl>

              {(showAdmin || project.links.preview || project.links.gitHub) && (
                <div className="project-page__actions">
                  {showAdmin && (
                    <a className="btn" href="#admin-demo">
                      Посмотреть админку
                    </a>
                  )}
                  {project.links.preview && (
                    <a className="btn" href={project.links.preview} target="_blank" rel="noopener noreferrer">
                      Открыть сайт
                      <FiArrowUpRight aria-hidden />
                    </a>
                  )}
                  {project.links.gitHub && (
                    <BtnGitHub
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
                  alt={`Скриншот проекта «${project.title}»`}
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
                Другие проекты
              </h2>

              <ProjectGrid projects={otherProjects} trio />
            </section>
          )}
        </div>
      </div>

      <section className="section section--cta" id="contact">
        <div className="container">
          <ContactCta />
        </div>
      </section>
    </main>
  )
}
