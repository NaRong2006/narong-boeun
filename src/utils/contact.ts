export const fields = [
  { name: 'name', label: 'Full Name', autoComplete: 'name', max: 100 },
  { name: 'email', label: 'Email Address', autoComplete: 'email', max: 254 },
  { name: 'subject', label: 'Subject', max: 160 },
  { name: 'message', label: 'Message', max: 1500 },
] as const

export type Field = (typeof fields)[number]['name']
export type FormErrors = Partial<Record<Field, string>>
export type ContactMessage = Record<Field, string>

export function contactDelivery(env: ImportMetaEnv) {
  const publicKey = env.VITE_EMAILJS_PUBLIC_KEY?.trim()
  const templateId = env.VITE_EMAILJS_TEMPLATE_ID?.trim()
  const serviceId = env.VITE_EMAILJS_SERVICE_ID?.trim()
  const endpoint = env.VITE_CONTACT_ENDPOINT?.trim()
  if (publicKey && templateId && serviceId) {
    return { provider: 'EmailJS', publicKey, templateId, serviceId } as const
  }
  // Partial settings must never silently route a visitor's message to another provider.
  if (publicKey || templateId || serviceId) return { provider: 'incomplete' } as const
  if (endpoint) return { provider: 'custom', endpoint } as const
  return { provider: 'FormSubmit' } as const
}

export function readMessage(form: HTMLFormElement) {
  const data = new FormData(form)
  const message = {} as ContactMessage
  const errors: FormErrors = {}
  for (const { name, label, max } of fields) {
    const value = String(data.get(name) ?? '').trim()
    message[name] = value
    if (!value) errors[name] = label + ' is required.'
    else if (value.length > max) errors[name] = 'Use no more than ' + max + ' characters.'
    else if (
      name === 'email' &&
      (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ||
        !form.querySelector<HTMLInputElement>('#email')?.validity.valid)
    )
      errors[name] = 'Enter a valid email address.'
  }
  return { message, errors }
}

export async function sendMessage(
  message: ContactMessage,
  recipient: { email: string; website: string },
  delivery: ReturnType<typeof contactDelivery>,
) {
  if (delivery.provider === 'incomplete') return 'error'
  const headers = { Accept: 'application/json' }
  const signal = AbortSignal.timeout(delivery.provider === 'FormSubmit' ? 100000 : 15000)
  if (delivery.provider === 'EmailJS') {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: delivery.serviceId,
        template_id: delivery.templateId,
        user_id: delivery.publicKey,
        template_params: {
          ...message,
          from_name: message.name,
          from_email: message.email,
          reply_to: message.email,
          title: message.subject,
        },
      }),
      signal,
    })
    const result = (await response.text()).trim()
    return response.ok && (result === 'OK' || result === '"OK"') ? 'sent' : 'error'
  }
  if (delivery.provider === 'custom') {
    const response = await fetch(delivery.endpoint, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
      signal,
    })
    // A static host may return the portfolio HTML for an unconfigured API path.
    if (!response.ok || response.headers.get('content-type')?.includes('text/html')) return 'error'
    if (response.headers.get('content-type')?.includes('application/json')) {
      const result = await response.json()
      if (result?.success === false || result?.success === 'false' || result?.error) return 'error'
    }
    return 'sent'
  }

  const response = await fetch('https://formsubmit.co/ajax/' + recipient.email, {
    method: 'POST',
    headers,
    body: new URLSearchParams({
      ...message,
      _subject: 'Portfolio · ' + message.subject,
      _url: recipient.website,
      _template: 'table',
    }),
    signal,
  })
  const result = await response.json()
  // FormSubmit can return HTTP 200 for both activation and rejected submissions.
  if (/activat|confirm your (form|email)|verify your (form|email)/i.test(result?.message ?? '')) {
    return 'activation'
  }
  return response.ok && (result?.success === true || result?.success === 'true') ? 'sent' : 'error'
}

export function draftLink(recipient: string, { name, email, subject, message }: ContactMessage) {
  const body = message + '\r\n\r\n' + name + '\r\n' + email
  return (
    'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
  )
}
