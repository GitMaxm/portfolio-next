import { projectsContent } from '@/features/main/portfolio-content';
import { FilteredProjectList } from '@/features/main/project-filter';
import { SectionHead } from '@/shared/ui/main';

import { pageMetadata } from '../pageMetadata';

export const metadata = pageMetadata({
  title: 'Проекты',
  description:
    'Работы фронтенд-разработчика Максима Иваненко: вёрстка лендингов, веб-приложения ' +
    'на React и Next.js и нативные приложения. Демо и исходный код на GitHub.',
  path: '/projects/',
});

const ProjectsPage = () => {
  const projects = projectsContent.getProjects();

  return (
    <main id="main" className="section">
      <div className="container">
        <SectionHead as="h1" title="Проекты">
          Здесь собраны мои работы: вёрстка лендингов, веб-приложения на React и Next.js
          и нативные приложения. Ссылки на демо и код есть на странице проекта.
        </SectionHead>
        <FilteredProjectList projects={projects}/>
      </div>
    </main>
  );
};

export default ProjectsPage;
