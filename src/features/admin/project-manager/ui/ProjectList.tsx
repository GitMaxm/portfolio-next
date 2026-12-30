'use client'

import type { IProjectListProps } from "../model/types"
import { useProjects } from "../model/useProjects"
import { FeaturedProjects } from "./FeaturedProjects"
import { ProjectTable } from "./ProjectTable"

export const ProjectList = ({ initialProjects, featuredIds }: IProjectListProps) => {
  const { projects, deletingId, handleDeleteClick } = useProjects(initialProjects);

  return (
    <>
      <FeaturedProjects initialProjects={projects} featuredIds={featuredIds}/>
      <ProjectTable
        projects={projects}
        deletingId={deletingId}
        onDeleteClick={handleDeleteClick}
      />
    </>
  )
}
