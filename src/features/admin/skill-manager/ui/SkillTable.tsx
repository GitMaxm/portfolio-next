import { SKILL_CATEGORIES, SkillIcon, type TSkillLevel } from "@/entities/main/skill";
import { THEAD_SKILLS } from "@/shared/config";
import { DataTable, EmptyTable, TableActions } from "@/shared/ui/admin";

import type { ISkillTableProps } from '../model/types';
import styles from './SkillTable.module.scss';

const LEVEL_TONE: Record<TSkillLevel, string> = {
  'уверенный': styles.toneHigh,
  'практический': styles.toneMid,
  'базовый': styles.toneLow,
};

export const SkillTable = ({ skills, deletingId, onDeleteClick }: ISkillTableProps) => {

  if (skills.length === 0) {
    return (
      <EmptyTable
        title="Навыков пока нет"
        description="Добавьте первый — он появится в блоке «Навыки» на сайте."
        href="/admin/skills/new/"
        action="Добавить навык"
      />
    );
  }

  return (
    <DataTable columns={THEAD_SKILLS} align="middle">
      {skills.map(({ id, name, category, level, description, iconPath, iconColor, iconViewBox }) => (
        <tr key={id} aria-busy={deletingId === id}>
          <td className={styles.mono}>{id}</td>

          <td>
            <SkillIcon
              path={iconPath}
              color={iconColor}
              viewBox={iconViewBox}
              size={24}
              title={name}
            />
          </td>

          <td className={styles.strong}>{name}</td>
          <td>{SKILL_CATEGORIES[category]}</td>

          <td>
            <span className={`${styles.level} ${LEVEL_TONE[level] ?? ''}`}>{level}</span>
          </td>

          <td className={styles.cellWide}>
            <span className={styles.clamp}>{description}</span>
          </td>

          <td>
            <TableActions
              href={`/admin/skills/edit/${id}/`}
              title={name}
              deleting={deletingId === id}
              onDelete={() => onDeleteClick(id)}
            />
          </td>
        </tr>
      ))}
    </DataTable>
  )
}
