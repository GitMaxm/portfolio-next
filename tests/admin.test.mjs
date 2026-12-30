import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdir, readFile, unlink } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'

import { chromium } from 'playwright-core'

import { fixture } from './fixture.mjs'

test('Портфолио в Chrome на отдельной копии данных', async t => {
  const { dir, base, api, stopApi } = await fixture(t)
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const context = await browser.newContext({ baseURL: base, reducedMotion: 'reduce' })
  context.setDefaultTimeout(20000)
  const page = await context.newPage()
  const content = async () => JSON.parse(await readFile(path.join(dir, 'content/portfolio.json'), 'utf8'))
  const images = () => readdir(path.join(dir, 'public/img/projects'))
  const button = (name, tab = page) => tab.getByRole('button', { name, exact: true })
  const open = async (url, tab = page) => {
    await tab.goto(url)
    await tab.waitForLoadState('networkidle')
  }
  const upload = async name => {
    await page
      .locator('input[type=file]')
      .first()
      .setInputFiles({
        name,
        mimeType: 'image/webp',
        buffer: await readFile(path.join(dir, 'public/img/about/me.webp')),
      })
    await page.locator('.project img[src^="blob:"]').waitFor()
  }
  const initial = await content()
  const project = initial.projects.find(item => !item.draft)
  const edit = `/admin/projects/edit/${project.id}/`

  await t.test('Две вкладки: устаревшие правки не возвращают удалённую обложку', async () => {
    const other = await context.newPage()
    await open(edit)
    await open(edit, other)
    await other.fill('#f-title', 'Устаревшее название')
    await upload('replacement.webp')
    await button('Сохранить').click()
    await page.waitForURL('**/admin/projects/')
    const changed = (await content()).projects.find(item => item.id === project.id)
    assert.notDeepEqual(changed.image, project.image)
    const result = other.waitForResponse(response => response.request().method() === 'PUT')
    await button('Сохранить', other).click()
    assert.equal((await result).status(), 412)
    await other.getByText('Данные уже изменены').waitFor()
    assert.deepEqual(
      (await content()).projects.find(item => item.id === project.id),
      changed,
    )
    assert((await images()).includes(changed.image.main))
    await other.close()
  })

  await t.test('Восстановление возвращает JSON и обложки, создаёт копию для отмены', async () => {
    await open('/admin/backups/')
    await button('Восстановить').first().click()
    await page.locator('.swal2-confirm').click()
    await page.getByText('Контент восстановлен').waitFor()
    assert.deepEqual(await content(), initial)
    assert((await images()).includes(project.image.main ?? project.image.preview))
    const { entries } = await (await fetch(api + '/backups/')).json()
    assert.equal(entries.length, 2)
  })

  await t.test('Главная на 320 px, тема и возврат из карточки к фильтру', async () => {
    await page.setViewportSize({ width: 320, height: 740 })
    await open('/')
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    await button('Тёмная тема').click()
    await open('/projects/?stack=' + encodeURIComponent(project.stack.toLowerCase()))
    assert(await page.locator('body.dark').count())
    const count = initial.projects.filter(item => !item.draft && item.stack === project.stack).length
    assert.equal(await page.locator('.project').count(), count)
    await page.locator('.project a').first().click()
    await page.locator('.project-page__back').click()
    await page.waitForURL('**/projects/?stack=*')
    await page.locator('.project-filter [aria-pressed=true]:not(:first-child)').waitFor()
    assert.equal(await page.locator('.project').count(), count)
    await page.setViewportSize({ width: 1280, height: 800 })
  })

  await t.test('При сужении окна до 320 px страница проекта помещается уже в первом кадре', async () => {
    await page.setViewportSize({ width: 1440, height: 910 })
    await open('/project/' + project.id + '/')
    await page.evaluate(async () => {
      await document.fonts.ready
      window.resizeWidths = new Promise(resolve => {
        window.addEventListener(
          'resize',
          () => {
            const first = document.documentElement.scrollWidth
            requestAnimationFrame(() => resolve([first, document.documentElement.scrollWidth]))
          },
          { once: true },
        )
      })
    })
    await page.setViewportSize({ width: 320, height: 780 })
    assert.deepEqual(await page.evaluate(() => window.resizeWidths), [320, 320])
  })

  await t.test('Переключение языка сохраняет страницу, фильтр, якорь и порядок подборки', async () => {
    await page.setViewportSize({ width: 320, height: 740 })
    await open('/#projects')
    await page.locator('.nav-language').click()
    await page.waitForURL('**/en/#projects')
    await page.locator('html[lang="en"] .nav-language').waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    assert.deepEqual(
      await page.locator('.project a').evaluateAll(links => links.map(link => link.getAttribute('href'))),
      initial.homepage.projectIds.map(id => '/en/project/' + id + '/'),
    )
    await open('/projects/?stack=' + encodeURIComponent(project.stack))
    await page.locator('.nav-language').click()
    await page.waitForURL('**/en/projects/?stack=*')
    await page.locator('.project-filter [aria-pressed=true]:not(:first-child)').waitFor()
    await page.locator('.project a').first().click()
    await page.waitForURL('**/en/project/*/?stack=*')
    const english = new URL(page.url())
    await page.locator('.nav-language').click()
    await page.waitForURL(base + english.pathname.slice(3) + english.search)
    await page.locator('html[lang="ru"] .project-page__back').click()
    await page.waitForURL('**/projects/?stack=*')
    assert.equal(new URL(page.url()).searchParams.get('stack'), project.stack)
    await page.setViewportSize({ width: 1280, height: 800 })
  })

  await t.test(
    'Наведение на карточки работает только с мышью, фильтры доступны касанием и клавиатурой',
    async () => {
      const touch = await browser.newPage({
        baseURL: base,
        hasTouch: true,
        viewport: { width: 375, height: 812 },
        reducedMotion: 'reduce',
      })
      try {
        for (const tab of [touch, page]) {
          await open('/projects/', tab)
          const card = tab.locator('.project').first()
          const appearance = () =>
            card.evaluate(element => [
              getComputedStyle(element).borderColor,
              getComputedStyle(element.querySelector('.project__title')).color,
              getComputedStyle(element.querySelector('.project__body'), '::before').transform,
            ])
          await tab.mouse.move(0, 0)
          const before = await appearance()
          await card.hover()
          await card.evaluate(element =>
            Promise.all(
              element
                .getAnimations({ subtree: true })
                .filter(animation => animation instanceof CSSTransition)
                .map(animation => animation.finished),
            ),
          )
          if (tab === touch) {
            assert.deepEqual(await appearance(), before)
            const filter = tab.locator('.project-filter button').nth(1)
            await filter.tap()
            await tab.locator('.project-filter button:nth-child(2)[aria-pressed=true]').waitFor()
          } else {
            assert.notDeepEqual(await appearance(), before)
            await tab.locator('.project-filter button').first().focus()
            await tab.keyboard.press('Tab')
            assert.equal(await tab.locator('.project-filter button:focus-visible').count(), 1)
          }
        }
      } finally {
        await touch.close()
      }
    },
  )

  if (initial.projects.some(item => item.id === 'portfolio' && !item.draft)) {
    await t.test('Демонстрация админки переключает четыре снимка и закрывается по Escape', async () => {
      await open('/project/portfolio/')
      await page.locator('a[href="#admin-demo"]').click()
      const demo = page.locator('#admin-demo')
      const choices = demo.getByRole('group').getByRole('button')
      assert.equal(await choices.count(), 4)
      assert.equal(await demo.locator('img').count(), 1)
      const images = new Set()
      for (const choice of await choices.all()) {
        await choice.click()
        await choice.and(demo.locator('[aria-pressed="true"]')).waitFor()
        await demo.locator('figure img[aria-hidden="false"]').evaluate(image => image.decode())
        images.add(await demo.locator('figure img[aria-hidden="false"]').getAttribute('src'))
      }
      assert.equal(images.size, 4)
      await demo.locator('figure button').click()
      await demo.getByRole('dialog').waitFor()
      await page.keyboard.press('Escape')
      await demo.locator('dialog').waitFor({ state: 'hidden' })
    })
  }

  await t.test('Пустая подборка, отмена и повторная запись', async () => {
    await open('/admin/projects/')
    const chosen = page.locator('fieldset input:checked')
    while (await chosen.count()) {
      await chosen.first().uncheck()
    }
    const save = button('Сохранить подборку')
    if (initial.homepage.projectIds.length) {
      await save.click()
      await page.getByText('Подборка сохранена').waitFor()
      assert.deepEqual((await content()).homepage.projectIds, [])
    }
    await open('/admin/projects/')
    await page.locator('fieldset input').first().check()
    await button('Отменить').click()
    assert.equal(await chosen.count(), 0)
    await page.locator('fieldset input').first().check()
    await save.click()
    await page.getByText('Подборка сохранена').waitFor()
    assert.deepEqual((await content()).homepage.projectIds, [project.id])
  })

  await t.test('Смена группы и имени навыка сохраняется после перезагрузки', async () => {
    const skill = initial.skills[0]
    const path = `/admin/skills/edit/${skill.id}/`
    const group = skill.category === 'core' ? 'tools' : 'core'
    await open(path)
    await page.fill('#s-name', 'Test skill')
    await page.locator('summary').filter({ hasText: 'Английская версия' }).click()
    await page.fill('[name=nameEn]', 'English skill')
    await page.fill('[name=descriptionEn]', 'Skill details')
    await page.selectOption('#s-category', group)
    await button('Сохранить').click()
    await page.waitForURL('**/admin/skills/')
    await open(path)
    assert.equal(await page.inputValue('#s-category'), group)
    assert.equal(await page.inputValue('#s-name'), 'Test skill')
    assert.equal(await page.inputValue('[name=nameEn]'), 'English skill')
    assert.equal(await page.inputValue('[name=descriptionEn]'), 'Skill details')
    await open('/en/')
    await page.getByText('English skill', { exact: true }).waitFor()
  })

  await t.test('Конкурентные записи, лимит копий и отказ при повреждении', async () => {
    const put = async (item, title) => {
      const hash = createHash('sha256').update(JSON.stringify(item)).digest('hex')
      const response = await fetch(api + '/projects/' + item.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'If-Match': `"${hash}"` },
        body: JSON.stringify({ ...item, title }),
      })
      return response.status
    }
    const results = await Promise.all([put(project, 'One'), put(project, 'Two')])
    assert.deepEqual(results.sort(), [200, 412])
    for (let i = 0; i < 3; i++) {
      const item = (await content()).projects.find(entry => entry.id === project.id)
      assert.equal(await put(item, 'Title ' + i), 200)
    }
    const before = await content()
    const { entries, version } = await (await fetch(api + '/backups/')).json()
    assert.equal(entries.length, 5)
    const id = entries[0].id
    await unlink(path.join(dir, '.portfolio-backups', id, project.image.main ?? project.image.preview))
    const result = await fetch(api + '/backups/' + id, { method: 'POST', headers: { 'If-Match': version } })
    assert.equal(result.status, 500)
    assert.deepEqual(await content(), before)
  })

  await t.test('Если текущая обложка потеряна, её можно вернуть из целой копии', async () => {
    const { entries, version } = await (await fetch(api + '/backups/')).json()
    const file = project.image.main ?? project.image.preview
    await unlink(path.join(dir, 'public/img/projects', file))
    const result = await fetch(api + '/backups/' + entries[1].id, {
      method: 'POST',
      headers: { 'If-Match': version },
    })
    assert.equal(result.status, 200)
    assert((await images()).includes(file))
    const latest = await (await fetch(api + '/backups/')).json()
    assert.equal(latest.entries[0].incomplete, true)
    assert.equal(latest.entries.length, 5)
  })

  await t.test('Перевод карточки сохраняется, а пустые поля возвращают русский текст', async () => {
    await open(edit)
    const title = await page.inputValue('#f-title')
    const description = await page.inputValue('#f-desc')
    const toggle = page.locator('summary').filter({ hasText: 'Английская версия' }).first()
    await toggle.click()
    await page.fill('[name=titleEn]', '  English project  ')
    await page.fill('[name=descriptionEn]', 'English description')
    await button('EN').click()
    assert.equal(await page.locator('.project__title').innerText(), 'English project')
    await button('RU').click()
    assert.equal(await page.locator('.project__title').innerText(), title)
    await toggle.click()
    await button('Сохранить').click()
    await page.waitForURL('**/admin/projects/')
    const englishPath = '/en/project/' + project.id + '/'
    await open(englishPath)
    assert.equal(await page.locator('h1').innerText(), 'English project')
    assert.equal(await page.locator('.project-page__lead').innerText(), 'English description')
    await open(edit)
    await toggle.click()
    await page.fill('[name=titleEn]', '   ')
    await page.fill('[name=descriptionEn]', '')
    await button('Сохранить').click()
    await page.waitForURL('**/admin/projects/')
    await open(englishPath)
    assert.equal(await page.locator('h1').innerText(), title)
    assert.equal(await page.locator('.project-page__lead').textContent(), description)
  })

  await t.test('Кейс сохраняет порядок, скриншот и восстановление после удаления', async () => {
    const current = async () => (await content()).projects.find(item => item.id === project.id)
    const previous = (await current()).blocks ?? []
    const editor = page.getByRole('region', { name: 'Блоки кейса' })
    const save = async () => {
      await button('Сохранить').click()
      await page.waitForURL('**/admin/projects/')
    }
    await open(edit)
    for (const title of ['Вводная', 'Пример']) {
      await button('Добавить блок').click()
      await editor.getByLabel('Заголовок', { exact: true }).last().fill(title)
      await editor.getByLabel('Текст', { exact: true }).last().fill('Текст блока')
      await editor.locator('summary').filter({ hasText: 'Английская версия' }).last().click()
      await editor
        .getByLabel('Заголовок на английском')
        .last()
        .fill(title === 'Вводная' ? 'Intro' : 'Example')
      await editor
        .getByLabel('Текст на английском')
        .last()
        .fill(title === 'Вводная' ? 'Intro text' : 'Example text')
    }
    const buffer = await readFile(path.join(dir, 'public/img/about/me.webp'))
    await editor
      .locator('input[type=file]')
      .last()
      .setInputFiles(
        ['first', 'second', 'third'].map(id => ({ name: `case-${id}.webp`, mimeType: 'image/webp', buffer })),
      )
    await button('Скриншот 2 левее').last().click()
    await button('Убрать скриншот 3').last().click()
    await button(`Блок ${previous.length + 2} выше`).click()
    await save()
    const saved = (await current()).blocks
    assert.deepEqual(
      saved.slice(-2).map(block => block.title),
      ['Пример', 'Вводная'],
    )
    assert.deepEqual(
      saved.slice(-2).map(block => block.titleEn),
      ['Example', 'Intro'],
    )
    await open('/en/project/' + project.id + '/')
    assert.deepEqual((await page.locator('.project-case h2').allTextContents()).slice(-2), [
      'Example',
      'Intro',
    ])
    await page.getByText('Example text', { exact: true }).waitFor()
    const [name, other] = saved.at(-2).images
    assert.equal(saved.at(-2).images.length, 2)
    assert.match(name, /^case-second-/)
    assert.match(other, /^case-first-/)
    assert((await images()).includes(name))
    await open(edit)
    for (let i = 0; i < 2; i++) {
      await button(`Удалить блок ${previous.length + 1}`).click()
      await page.locator('.swal2-confirm').click()
      await page.locator('.swal2-confirm').waitFor({ state: 'hidden' })
    }
    await save()
    assert.deepEqual((await current()).blocks ?? [], previous)
    assert(!(await images()).includes(name))
    assert(!(await images()).includes(other))
    await page.goto('about:blank')
    const { entries, version } = await (await fetch(api + '/backups/')).json()
    const result = await fetch(api + '/backups/' + entries[0].id, {
      method: 'POST',
      headers: { 'If-Match': version },
    })
    assert.equal(result.status, 200)
    assert.deepEqual((await current()).blocks, saved)
    assert((await images()).includes(other))
    assert((await images()).includes(name))
    await open(edit)
    await page.getByText(`${previous.length + 1}. Пример`, { exact: true }).waitFor()
    await page.goto('about:blank')
  })

  await t.test('Остановка json-server не оставляет загруженных файлов', async () => {
    await open(edit)
    const before = await images()
    const previous = await content()
    await upload('offline.webp')
    await stopApi()
    const cleanup = page.waitForResponse(response => response.url().endsWith('/images/cleanup/'))
    await button('Сохранить').click()
    assert.equal((await cleanup).status(), 200)
    await page.getByText('Не удалось сохранить проект').waitFor()
    assert.deepEqual(await images(), before)
    assert.deepEqual(await content(), previous)
  })
})
