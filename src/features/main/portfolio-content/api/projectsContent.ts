import content from '@content/portfolio.json';

import { FEATURED_LIMIT, type IProject, type TProjectId } from '@/entities/main/project';

const projects = (content.projects as IProject[])
  .filter((project) => !project.draft)
  .toReversed();

export const projectsContent = {
  getFeatured() {
    const byId = new Map(projects.map(project => [String(project.id), project]));

    return [...new Set(content.homepage.projectIds)]
      .map(id => byId.get(String(id)))
      .filter((project): project is IProject => Boolean(project))
      .slice(0, FEATURED_LIMIT);
  },

  getProjects() {
    return projects;
  },

  getProjectById(id: TProjectId) {
    return projects.find((project) => String(project.id) === String(id));
  },
};
