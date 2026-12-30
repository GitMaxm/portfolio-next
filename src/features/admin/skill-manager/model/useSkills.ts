import { useState } from 'react'

import { type ISkill, skillsApi, type TSkillId } from '@/entities/main/skill'
import { showWriteError, swalConfirm, swalSuccess } from '@/shared/lib'

export const useSkills = (initialSkills: ISkill[]) => {
  const [skills, setSkills] = useState<ISkill[]>(initialSkills);
  const [deletingId, setDeletingId] = useState<TSkillId | null>(null);

  const handleDeleteClick = async (id: TSkillId) => {
    if (deletingId !== null) {
      return;
    }

    const result = await swalConfirm('Удалить навык?', 'Это действие нельзя отменить');

    if (!result.isConfirmed) {
      return;
    }

    setDeletingId(id);

    try {
      const deleted = skills.find(item => item.id === id);

      if (!deleted) {
        return;
      }

      await skillsApi.deleteSkill(deleted);
      setSkills(prev => prev.filter(s => s.id !== id));
      await swalSuccess('Удалено', 'Навык удалён');
    } catch (error) {
      await showWriteError(error, 'Не удалось удалить навык');
    } finally {
      setDeletingId(null);
    }
  };

  return {
    skills,
    deletingId,
    handleDeleteClick,
  };
};
