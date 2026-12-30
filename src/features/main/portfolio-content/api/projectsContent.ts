import content from '@content/portfolio.json'

import { FEATURED_LIMIT, type IProject, type TProjectId } from '@/entities/main/project'
import type { TLocale } from '@/shared/config'

const projects = (content.projects as IProject[]).filter(project => !project.draft).toReversed()

const translated = projects.map(project => ({
  ...project,
  title: project.titleEn ?? project.title,
  description: project.descriptionEn ?? project.description,
  blocks: project.blocks?.map(block => ({
    ...block,
    title: block.titleEn ?? block.title,
    text: block.textEn ?? block.text,
  })),
}))

export const projectsContent = (locale: TLocale = 'ru') => {
  const list = locale === 'en' ? translated : projects
  return {
    getFeatured() {
      const byId = new Map(list.map(project => [String(project.id), project]))

      return [...new Set(content.homepage.projectIds)]
        .map(id => byId.get(String(id)))
        .filter((project): project is IProject => Boolean(project))
        .slice(0, FEATURED_LIMIT)
    },

    getProjects() {
      return list
    },

    getProjectById(id: TProjectId) {
      return list.find(project => String(project.id) === String(id))
    },
  }
}
