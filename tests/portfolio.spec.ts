import { expect, test } from '@playwright/test'
import { draftLink } from '../src/utils/contact'

test('desktop navigation, filters, modal links and theme', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  const download = page.waitForEvent('download')
  await page.locator('header').getByText('Download CV').click()
  expect((await download).suggestedFilename()).toBe('Boeun-Narong-CV.pdf')
  const nav = page.getByRole('navigation', { name: 'Main' })
  await nav.getByText('Skills').click()
  await expect(nav.getByText('Skills')).toHaveAttribute('aria-current', 'location')
  await page.getByRole('button', { name: 'Mobile', exact: true }).click()
  await expect(page.locator('#skills h3')).toHaveText(['Mobile Development'])
  await expect(page.locator('#skills')).toContainText('Flutter')
  await nav.getByText('Projects').click()
  await expect(nav.getByText('Projects')).toHaveAttribute('aria-current', 'location')
  const cards = page.locator('article')
  await expect(cards).toHaveCount(4)
  for (const card of await cards.all()) {
    const title = await card.locator('h3').innerText()
    await card.getByRole('button').click()
    const dialog = page.getByRole('dialog', { name: title })
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('Key features')
    for (const link of await dialog.getByRole('link').all()) {
      await expect(link).toHaveAttribute('href', /^https:\/\//)
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  }
})

test('mobile section links survive changes in content height', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(390)
  const go = async (title: string) => {
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.getByRole('navigation', { name: 'Mobile' }).getByText(title, { exact: true }).click()
    await expect(page.getByRole('navigation', { name: 'Mobile' })).toHaveCount(0)
    await expect
      .poll(() =>
        page.locator('#' + title.toLowerCase()).evaluate((el) => Math.round(el.getBoundingClientRect().top)),
      )
      .toBe(96)
  }
  await go('About')
  await page.getByRole('button', { name: 'Mobile Development' }).click()
  await go('Skills')
  await page.getByRole('button', { name: 'Tools', exact: true }).click()
  await go('Projects')
  await go('Education')
  await go('Contact')
})

test('reduced motion, required fields, malformed email and copy action', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(text: string) {
          sessionStorage.setItem('copy', text)
        },
      },
    })
  })
  await page.goto('/')
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('.scene img')).toBeVisible()
  await page.getByRole('button', { name: 'Copy email address' }).click()
  expect(await page.evaluate(() => sessionStorage.getItem('copy'))).toBe('boeunnarong2006@gmail.com')
  const form = page.locator('form')
  await form.getByRole('button').click()
  await expect(form.locator('[aria-invalid=true]')).toHaveCount(4)
  await form.getByLabel('Full Name').fill('Test')
  await form.getByLabel('Email Address').fill('invalid@address')
  await form.getByLabel('Subject').fill('Question')
  await form.getByLabel('Message').fill('Message')
  await form.getByRole('button').click()
  await expect(form.locator('[aria-invalid=true]')).toHaveCount(1)
  await expect(form.getByLabel('Email Address')).toBeFocused()
})

test('draft preserves special characters and line breaks without sending mail', () => {
  const data = { name: 'Test', email: 'test@example.org', subject: 'A & B?', message: 'Hello +\nLine #2' }
  const url = new URL(draftLink('narong@example.org', data))
  expect(url.protocol).toBe('mailto:')
  expect(url.pathname).toBe('narong@example.org')
  expect(url.searchParams.get('subject')).toBe(data.subject)
  expect(url.searchParams.get('body')).toBe(data.message + '\r\n\r\nTest\r\ntest@example.org')
})

test('contact waits for confirmation, keeps failed messages and submits to the portfolio inbox', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const form = page.locator('form')
  const status = form.getByRole('status')
  test.skip(!(await status.innerText()).includes('FormSubmit'), 'Applies to FormSubmit builds')
  const requests: URLSearchParams[] = []
  const responses = [
    { success: 'false', message: 'Rejected' },
    { success: 'true', message: 'Please activate your form' },
    { success: 'true', message: 'Submitted' },
  ]
  // Intercept every outgoing POST so this test can never send a real email.
  await page.route('**/*', async (route) => {
    const request = route.request()
    if (request.method() !== 'POST') return route.continue()
    expect(request.url()).toBe('https://formsubmit.co/ajax/boeunnarong2006@gmail.com')
    requests.push(new URLSearchParams(request.postData() ?? ''))
    await route.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      json: responses.shift(),
    })
  })
  const button = form.getByRole('button')
  const message = form.getByLabel('Message', { exact: true })
  await form.getByLabel('Full Name').fill('Test Visitor')
  await form.getByLabel('Email Address').fill('visitor@example.org')
  await form.getByLabel('Subject').fill('A & B?')
  await message.fill('Hello +\nLine #2')
  await button.click()
  await expect(status).toContainText('Delivery wasn’t confirmed')
  await expect(message).toHaveValue('Hello +\nLine #2')
  await expect(status.getByRole('link')).toHaveAttribute('href', /^mailto:boeunnarong2006@gmail\.com\?/)
  await button.click()
  await expect(status).toContainText('awaiting activation')
  await expect(message).toHaveValue('Hello +\nLine #2')
  await expect(button).toBeDisabled()
  await message.fill('Updated message')
  await button.click()
  await expect(status).toContainText('accepted for delivery')
  await expect(message).toHaveValue('')
  expect(requests).toHaveLength(3)
  expect(requests[0].get('email')).toBe('visitor@example.org')
  expect(requests[0].get('_subject')).toBe('Portfolio · A & B?')
  expect(requests[0].get('message')).toBe('Hello +\nLine #2')
  expect(requests[2].get('message')).toBe('Updated message')
})

test('EmailJS keeps a rejected message and clears it only on an OK response', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const form = page.locator('form')
  const status = form.getByRole('status')
  test.skip(!(await status.innerText()).includes('EmailJS'), 'Applies to EmailJS builds')
  let attempts = 0
  await page.route('**/*', async (route) => {
    const request = route.request()
    if (request.method() !== 'POST') return route.continue()
    expect(request.url()).toBe('https://api.emailjs.com/api/v1.0/email/send')
    const payload = request.postDataJSON()
    expect(payload.service_id).toBeTruthy()
    expect(payload.template_id).toBeTruthy()
    expect(payload.user_id).toBeTruthy()
    expect(payload.template_params).toMatchObject({
      name: 'Test Visitor',
      email: 'visitor@example.org',
      reply_to: 'visitor@example.org',
      subject: 'Website inquiry',
      message: 'Hello!',
    })
    attempts++
    await route.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      status: attempts === 1 ? 422 : 200,
      body: attempts === 1 ? 'Invalid service' : 'OK',
    })
  })
  await form.getByLabel('Full Name').fill('Test Visitor')
  await form.getByLabel('Email Address').fill('visitor@example.org')
  await form.getByLabel('Subject').fill('Website inquiry')
  const message = form.getByLabel('Message', { exact: true })
  await message.fill('Hello!')
  await form.getByRole('button').click()
  await expect(status).toContainText('Delivery wasn’t confirmed')
  await expect(message).toHaveValue('Hello!')
  await form.getByRole('button').click()
  await expect(status).toContainText('accepted for delivery')
  await expect(message).toHaveValue('')
  expect(attempts).toBe(2)
})
