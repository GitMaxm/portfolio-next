import { THEAD_TABLE } from '@/shared/config'
import { DataTable, EmptyTable, TableActions } from '@/shared/ui/admin'

import type { IProjectTableProps } from '../model/types'
import styles from './ProjectTable.module.scss'

const renderList = (items?: string[]) => (Array.isArray(items) && items.length > 0 ? items.join(' · ') : '—')

export const ProjectTable = ({ projects, deletingId, onDeleteClick }: IProjectTableProps) => {
  if (projects.length === 0) {
    return (
      <EmptyTable
        title="Проектов пока нет"
        description="Добавьте первый — на сайте он появится после сборки."
        href="/admin/projects/new/"
        action="Добавить проект"
      />
    )
  }

  return (
    <DataTable columns={THEAD_TABLE}>
      {projects.map(({ id, title, stack, tools, libraries, description, image, links, draft }) => (
        <tr key={id} aria-busy={deletingId === id}>
          <td className={styles.mono}>{id}</td>

          <td className={styles.strong}>
            {title}
            {draft && <span className={styles.draftBadge}>черновик</span>}
          </td>

          <td>
            <span className={styles.tag}>{stack}</span>
          </td>

          <td className={styles.cellWide}>
            <span className={styles.clamp}>{renderList(tools)}</span>
          </td>

          <td className={styles.cellWide}>
            <span className={styles.clamp}>{renderList(libraries)}</span>
          </td>

          <td className={styles.cellWide}>
            <span className={styles.clamp}>{description}</span>
          </td>

          <td className={styles.mono}>
            <span className={styles.stackList}>
              <span>{image.main || '—'}</span>
              <span>{image.preview || '—'}</span>
            </span>
          </td>

          <td>
            <span className={styles.stackList}>
              <a href={links.gitHub} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a href={links.preview} target="_blank" rel="noopener noreferrer">
                Превью
              </a>
            </span>
          </td>

          <td>
            <TableActions
              href={`/admin/projects/edit/${id}/`}
              title={title}
              deleting={deletingId === id}
              onDelete={() => onDeleteClick(id)}
            />
          </td>
        </tr>
      ))}
    </DataTable>
  )
}
