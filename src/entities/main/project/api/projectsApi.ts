import { apiClient } from "@/shared/api";
import { CONTENT_API_URL } from '@/shared/config';

import type { IProject, TProjectDraft, TProjectId } from "../model/types";

const JSON_SERVER_URL = `${CONTENT_API_URL}/projects/`

const HOMEPAGE_URL = `${CONTENT_API_URL}/homepage/`;

interface IHomepage {
  projectIds: TProjectId[];
}

export const projectsApi = {
  getHomepage() {
    return apiClient.get<IHomepage>(HOMEPAGE_URL);
  },

  updateHomepage(projectIds: TProjectId[], original: TProjectId[]) {
    return apiClient.put<IHomepage>(HOMEPAGE_URL, { projectIds }, { projectIds: original });
  },

  getProjects() {
    return apiClient.get<IProject[]>(JSON_SERVER_URL);
  },

  getProjectById(id: TProjectId) {
    return apiClient.get<IProject>(JSON_SERVER_URL + id);
  },

  addProject(project: TProjectDraft) {
    return apiClient.post<IProject>(JSON_SERVER_URL, project);
  },

  updateProject(project: IProject, original: IProject) {
    return apiClient.put<IProject>(JSON_SERVER_URL + project.id, project, original);
  },

  deleteProject(project: IProject) {
    return apiClient.delete(JSON_SERVER_URL + project.id, project);
  }
}
