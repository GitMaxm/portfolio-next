import content from '@content/portfolio.json'

import type { ISkill } from '@/entities/main/skill'
import type { TLocale } from '@/shared/config'

const skills = content.skills as ISkill[]

export const skillsContent = {
  getSkills(locale: TLocale) {
    if (locale === 'en') {
      return skills.map(skill => ({
        ...skill,
        name: skill.nameEn ?? skill.name,
        description: skill.descriptionEn ?? skill.description,
      }))
    }
    return skills
  },
}
