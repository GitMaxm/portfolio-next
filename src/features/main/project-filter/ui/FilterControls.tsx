import { messages } from '@/shared/i18n'
import { useLocale } from '@/shared/ui/main'

import type { IFilterControlsProps } from '../model/types'

export const FilterControls = ({ filters, activeFilter, onFilterClick }: IFilterControlsProps) => {
  const t = messages[useLocale()]
  return (
    <div className="project-filter" role="group" aria-label={t.filter}>
      {filters.map(item => (
        <button
          type="button"
          className={activeFilter === item.category ? 'active' : ''}
          key={item.category}
          aria-pressed={activeFilter === item.category}
          onClick={() => onFilterClick(item.category)}
        >
          {item.category === 'all' ? t.all : item.category === 'HTML' ? t.markup : item.title}
        </button>
      ))}
    </div>
  )
}
