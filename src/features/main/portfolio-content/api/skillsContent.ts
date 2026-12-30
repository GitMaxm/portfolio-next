import content from '@content/portfolio.json';

import type { ISkill } from '@/entities/main/skill';

const skills = content.skills as ISkill[];

export const skillsContent = {
  getSkills() {
    return skills;
  },
};
