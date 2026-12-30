interface IBackup {
  id: string
  created: number
  action: string
  incomplete: boolean
  projects: number
  skills: number
}

export interface IBackupListProps {
  version: string
  entries: IBackup[]
}
