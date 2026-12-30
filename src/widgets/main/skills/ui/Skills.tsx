import './style.css'

import { SkillCard } from '@/entities/main/skill'
import { skillsContent } from '@/features/main/portfolio-content'
import type { ILocaleProps } from '@/shared/config'
import { messages } from '@/shared/i18n'
import { SectionHead } from '@/shared/ui/main'

export const Skills = ({ locale }: ILocaleProps) => {
  const t = messages[locale]
  const skills = skillsContent.getSkills(locale)
  const groups = Object.entries(t.categories)
    .map(([id, title]) => ({
      id,
      title,
      compact: id !== 'core',
      skills: skills.filter(skill => skill.category === id),
    }))
    .filter(group => group.skills.length > 0)
  const hasDifferentLevels = new Set(skills.map(skill => skill.level)).size > 1

  return (
    <div className="skills">
      <SectionHead title={t.skills}>{t.skillsIntro}</SectionHead>

      <div className="skills-groups">
        {groups.map(group => (
          <section key={group.id} className="skills-group" aria-labelledby={`skills-${group.id}`}>
            <h3 id={`skills-${group.id}`} className="skills-group__title">
              {group.title}
            </h3>

            <ul className={group.compact ? 'skills-list skills-list--compact' : 'skills-list'}>
              {group.skills.map(skill => (
                <SkillCard
                  key={skill.id}
                  skill={skill}
                  levelLabel={t.levels[skill.level]}
                  compact={group.compact}
                  showLevel={hasDifferentLevels}
                  headingAs="h4"
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
