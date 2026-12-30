/** В мок-данных id встречается и строкой, и числом — отражаем это честно. */
export type TProjectId = string | number;

export type TProjectStack = 'HTML' | 'React' | 'Next.js' | 'macOS' | 'Android';

export interface IProjectImage {
  main?: string;
  preview?: string;
}

export interface IProjectLinks {
  gitHub?: string;
  preview?: string;
}

export interface ICaseBlock {
  title: string;
  text: string;
  image?: string;
  images?: string[];
}

export interface IProject {
  id: TProjectId;
  title: string;
  stack: TProjectStack | string;
  description: string;
  tools: string[];
  image: IProjectImage;
  links: IProjectLinks;
  draft?: boolean;
  libraries?: string[];
  blocks?: ICaseBlock[];
}

export type TProjectDraft = Omit<IProject, 'id'>;
