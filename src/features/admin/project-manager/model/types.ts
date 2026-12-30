import type { ICaseBlock, IProject, IProjectImage, TProjectId } from '@/entities/main/project';

export interface IEditableBlock extends Pick<ICaseBlock, 'title' | 'text'> {
  key: string;
  attachments: (string | File)[];
}

export type TProjectFormMode = 'create' | 'edit';

export interface IProjectListProps {
  initialProjects: IProject[];
  featuredIds: TProjectId[];
}

export interface IProjectTableProps {
  projects: IProject[];
  onDeleteClick: (id: TProjectId) => void;

  deletingId: TProjectId | null;
}

export interface IProjectFormProps {
  project?: IProject;
  mode?: TProjectFormMode;
}

export type TImageTask = 'upload' | 'capture';

export interface IImageUploadProps {
  fileName?: string;
  previewUrl?: string;

  busyLabel?: string;
  onSelect: (file: File) => void;
  onRemove: () => void;
}

export interface IProjectImageFieldProps {
  canCapture: boolean;
  image: IProjectImage;
  pendingCover: { file: File; url: string } | null;
  busyLabel?: string;
  onSelect: (file: File) => void;
  onCapture: () => void;
  onRemove: () => void;
}

export interface IProjectLinksFieldProps {
  gitHubLink: string;
  previewLink: string;
  onGitHubLinkChange: (value: string) => void;
  onPreviewLinkChange: (value: string) => void;
}
