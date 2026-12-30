import type { TSkillCategory, TSkillLevel } from '../model/types';

export const SKILL_CATEGORIES: Record<TSkillCategory, string> = {
  core: 'Основа',
  markup: 'Вёрстка',
  tools: 'Библиотеки и инструменты',
};

export const SKILL_LEVELS: TSkillLevel[] = ['уверенный', 'практический', 'базовый'];

export const SKILL_ICON_VIEW_BOX = '0 0 24 24';

export const SKILL_ICON_SIZE = 40;
