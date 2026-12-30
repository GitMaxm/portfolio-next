import './style.css'

import { SKILL_CATEGORIES, SkillCard } from '@/entities/main/skill'
import { skillsContent } from '@/features/main/portfolio-content'
import { SectionHead } from '@/shared/ui/main'

export const Skills = () => {
  const skills = skillsContent.getSkills()
  const groups = Object.entries(SKILL_CATEGORIES)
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
      <SectionHead title="Мои навыки">
        Основной стек: React и Next.js на TypeScript, вокруг него вёрстка и инструменты.
      </SectionHead>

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
