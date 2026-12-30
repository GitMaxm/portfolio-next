import { type ILocaleProps, SITE_TITLE, type TLocale } from '@/shared/config'
import { messages } from '@/shared/i18n'
import { About } from '@/widgets/main/about'
import { ContactCta } from '@/widgets/main/contact-cta'
import { Header } from '@/widgets/main/header'
import { PreviewProjects } from '@/widgets/main/preview-projects'
import { Skills } from '@/widgets/main/skills'

import { pageMetadata } from './pageMetadata'

export const homeMetadata = (locale: TLocale) =>
  pageMetadata({
    locale,
    title: locale === 'ru' ? SITE_TITLE : messages.en.homeTitle,
    description: messages[locale].homeDescription,
    path: '/',
  })

export const Home = ({ locale }: ILocaleProps) => {
  return (
    <>
      <Header locale={locale} />

      <main id="main">
        <section className="section" id="projects">
          <div className="container">
            <PreviewProjects locale={locale} />
          </div>
        </section>

        <section className="section section--surface" id="about">
          <div className="container">
            <About locale={locale} />
          </div>
        </section>

        <section className="section">
          <div className="container">
            <Skills locale={locale} />
          </div>
        </section>

        <section className="section section--cta" id="contact">
          <div className="container">
            <ContactCta locale={locale} />
          </div>
        </section>
      </main>
    </>
  )
}
