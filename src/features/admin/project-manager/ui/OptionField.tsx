import { FormField } from '@/shared/ui/admin'

import styles from './OptionField.module.scss'

interface IOptionFieldProps {
  label: string
  options: string[]
  selected: Set<string>
  onToggle: (option: string) => void
}

export const OptionField = ({ label, options, selected, onToggle }: IOptionFieldProps) => (
  <FormField label={label}>
    <div className={styles.grid}>
      {options.map((option) => {
        const isSelected = selected.has(option)

        return (
          <button
            key={option}
            type="button"
            className={`${styles.chip} ${isSelected ? styles.active : ''}`}
            aria-pressed={isSelected}
            onClick={() => onToggle(option)}
          >
            <span className={styles.chipCheck}>{isSelected ? '✓' : ''}</span>
            {option}
          </button>
        )
      })}
    </div>
  </FormField>
)
