import type { ReactNode } from 'react'

import type { ITableColumn } from '@/shared/model'

import { Button, ButtonLink } from '../Button'
import styles from './index.module.scss'

interface IDataTableProps {
  columns: ITableColumn[]
  children: ReactNode
  align?: 'top' | 'middle'
}

interface ITableActionsProps {
  href: string
  title: string
  deleting: boolean
  onDelete: () => void
}

interface IEmptyTableProps {
  title: string
  description: string
  href: string
  action: string
}

export const DataTable = ({ columns, children, align = 'top' }: IDataTableProps) => (
  <div className={styles.card}>
    <div className={styles.scroll}>
      <table className={styles.table} data-align={align}>
        <thead>
          <tr>
            {columns.map(column => (
              <th key={column.id} scope="col">
                {column.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  </div>
)

export const TableActions = ({ href, title, deleting, onDelete }: ITableActionsProps) => (
  <span className={styles.rowActions}>
    <ButtonLink href={href} size="sm" title={`Изменить «${title}»`}>
      Изменить
    </ButtonLink>
    <Button size="sm" variant="danger" disabled={deleting} onClick={onDelete} title={`Удалить «${title}»`}>
      {deleting ? 'Удаление…' : 'Удалить'}
    </Button>
  </span>
)

export const EmptyTable = ({ title, description, href, action }: IEmptyTableProps) => (
  <div className={styles.empty}>
    <p className={styles.emptyTitle}>{title}</p>
    <p className={styles.emptyText}>{description}</p>
    <ButtonLink href={href} variant="primary">
      {action}
    </ButtonLink>
  </div>
)
