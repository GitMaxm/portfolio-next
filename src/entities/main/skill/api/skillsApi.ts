import { apiClient } from '@/shared/api';
import { CONTENT_API_URL } from '@/shared/config';

import type { ISkill, TSkillDraft, TSkillId } from '../model/types';

const JSON_SERVER_URL = `${CONTENT_API_URL}/skills/`

export const skillsApi = {
  getSkills() {
    return apiClient.get<ISkill[]>(JSON_SERVER_URL);
  },

  getSkillById(id: TSkillId) {
    return apiClient.get<ISkill>(JSON_SERVER_URL + id);
  },

  addSkill(skill: TSkillDraft) {
    return apiClient.post<ISkill>(JSON_SERVER_URL, skill);
  },

  updateSkill(skill: ISkill, original: ISkill) {
    return apiClient.put<ISkill>(JSON_SERVER_URL + skill.id, skill, original);
  },

  deleteSkill(skill: ISkill) {
    return apiClient.delete(JSON_SERVER_URL + skill.id, skill);
  }
}
