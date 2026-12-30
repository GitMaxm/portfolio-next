'use client'

import { useState } from 'react'

import { LIBRARIES_LIST, ProjectCard, STACK_OPTIONS, TOOLS_LIST } from '@/entities/main/project'
import { EditorForm, FormField } from '@/shared/ui/admin'

import type { IProjectFormProps } from '../model/types'
import { useProjectForm } from '../model/useProjectForm'
import { CaseEditor } from './CaseEditor'
import { OptionField } from './OptionField'
import styles from './ProjectForm.module.scss'
import { ProjectImageField } from './ProjectImageField'
import { ProjectLinksField } from './ProjectLinksField'

export const ProjectForm = ({ project, mode = 'edit' }: IProjectFormProps) => {
  const {
    blocks,
    updateBlocks,
    isCreate,
    isSubmitting,
    image,
    pendingCover,
    isImageBusy,
    imageBusyLabel,
    previewLink,
    setPreviewLink,
    markDirty,
    handleImageSelect,
    handleImageCapture,
    handleImageRemove,
    selectedTools,
    handleToolClick,
    selectedLibraries,
    handleLibraryClick,
    handleFormSubmit,
    handleCancelClick,
  } = useProjectForm(project, mode)

  const [title, setTitle] = useState(project?.title ?? '')
  const [stack, setStack] = useState(project?.stack ?? 'HTML')
  const [description, setDescription] = useState(project?.description ?? '')
  const [gitHub, setGitHub] = useState(project?.links.gitHub ?? '')

  return (
    <div className={styles.layout}>
      <EditorForm
        recordId={project?.id}
        isCreate={isCreate}
        isSubmitting={isSubmitting}
        submitDisabled={isImageBusy}
        onSubmit={handleFormSubmit}
        onCancel={handleCancelClick}
        onInput={markDirty}
      >
        <FormField htmlFor="f-title" label="Название">
          <input
            id="f-title"
            name="title"
            type="text"
            required
            placeholder="Название проекта"
            value={title}
            onChange={event => setTitle(event.target.value)}
          />
        </FormField>

        <FormField htmlFor="f-stack" label="Стек">
          <select id="f-stack" name="stack" value={stack} onChange={event => setStack(event.target.value)}>
            {STACK_OPTIONS.map(stack => (
              <option key={stack} value={stack}>
                {stack}
              </option>
            ))}
          </select>
        </FormField>

        <OptionField
          label="Инструменты"
          options={TOOLS_LIST}
          selected={selectedTools}
          onToggle={handleToolClick}
        />

        <OptionField
          label="Библиотеки"
          options={LIBRARIES_LIST}
          selected={selectedLibraries}
          onToggle={handleLibraryClick}
        />

        <FormField htmlFor="f-desc" label="Описание">
          <textarea
            id="f-desc"
            name="description"
            required
            placeholder="Что это за проект и что в нём интересного"
            value={description}
            onChange={event => setDescription(event.target.value)}
          />
        </FormField>

        <ProjectImageField
          image={image}
          pendingCover={pendingCover}
          busyLabel={imageBusyLabel}
          canCapture={Boolean(previewLink.trim())}
          onSelect={handleImageSelect}
          onCapture={handleImageCapture}
          onRemove={handleImageRemove}
        />

        <ProjectLinksField
          gitHubLink={gitHub}
          onGitHubLinkChange={setGitHub}
          previewLink={previewLink}
          onPreviewLinkChange={setPreviewLink}
        />

        <CaseEditor blocks={blocks} onChange={updateBlocks} />

        <label className={styles.draft}>
          <input type="checkbox" name="draft" defaultChecked={project?.draft ?? false} />
          <span>
            Черновик
            <span className={styles.draftHint}>Проект виден только в админке и не попадает на сайт</span>
          </span>
        </label>
      </EditorForm>

      <aside className={styles.preview}>
        <h2>Предпросмотр карточки</h2>
        <ul inert>
          <ProjectCard
            previewUrl={pendingCover?.url}
            project={{
              id: project?.id ?? 'preview',
              title: title.trim() || 'Название проекта',
              description: description.trim(),
              stack,
              tools: [...selectedTools],
              links: { gitHub: gitHub.trim(), preview: previewLink.trim() },
              image,
            }}
          />
        </ul>
      </aside>
    </div>
  )
}
