import { useState, type FormEvent } from 'react'
import { Check, Copy, LoaderCircle, Mail, MapPin, Phone, Send } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { profile } from '../data/profile'
import { Heading } from '../components/ui/Elements'
import { contactDelivery, fields, readMessage, sendMessage, draftLink, type FormErrors } from '../utils/contact'

const delivery = contactDelivery(import.meta.env)

function ContactForm() {
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<'idle' | 'working' | 'activation' | 'sent' | 'draft' | 'error'>('idle')
  const [draft, setDraft] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'working' || status === 'sent' || status === 'activation') return
    const form = event.currentTarget
    if (new FormData(form).get('_honey')) return
    const { message, errors } = readMessage(form)
    setErrors(errors)
    const first = Object.keys(errors)[0]
    if (first) {
      setStatus('idle')
      form.querySelector<HTMLElement>('#' + first)?.focus()
      return
    }
    const link = draftLink(profile.email, message)
    setDraft(link)
    if (delivery.provider === 'incomplete') {
      setStatus('draft')
      window.location.href = link
      return
    }
    setStatus('working')
    try {
      const result = await sendMessage(message, profile, delivery)
      if (result === 'sent') form.reset()
      setStatus(result)
    } catch {
      setStatus('error')
    }
  }
  return (
    <form className="contact-form panel" onSubmit={submit} method="post" noValidate>
      <input type="text" name="_honey" hidden tabIndex={-1} autoComplete="off" />
      {fields.map((field) => {
        const { name, label, max } = field
        const props = {
          id: name,
          name,
          required: true,
          maxLength: max,
          'aria-invalid': !!errors[name],
          'aria-describedby': errors[name] ? name + '-error' : undefined,
          disabled: status === 'working',
          onChange: () => {
            if (errors[name]) setErrors({ ...errors, [name]: undefined })
            if (status !== 'idle') setStatus('idle')
          },
        }
        return (
          <div className={'field field-' + name} key={name}>
            <label htmlFor={name}>{label}</label>
            {name === 'message' ? (
              <textarea {...props} rows={5} />
            ) : (
              <input
                {...props}
                type={name === 'email' ? 'email' : 'text'}
                autoComplete={'autoComplete' in field ? field.autoComplete : undefined}
              />
            )}
            {errors[name] && <small id={name + '-error'}>{errors[name]}</small>}
          </div>
        )
      })}
      <div className="form-end">
        <button
          type="submit"
          disabled={status === 'working' || status === 'sent' || status === 'activation'}
          className="button primary"
        >
          {status === 'working' ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Sending…
            </>
          ) : status === 'sent' ? (
            <>
              Message Accepted <Check size={17} />
            </>
          ) : (
            <>
              {delivery.provider === 'incomplete' ? 'Open Email Draft' : 'Send Message'} <Send size={17} />
            </>
          )}
        </button>
        <div role="status">
          {status === 'idle' && (delivery.provider === 'EmailJS' || delivery.provider === 'FormSubmit') && (
            <>Messages are processed by {delivery.provider}.</>
          )}
          {status === 'idle' && delivery.provider === 'incomplete' && 'Opens your email app to finish sending.'}
          {status === 'draft' && <>Send the draft in your email app or email <a href={draft}>{profile.email}</a>.</>}
          {status === 'working' && 'Waiting for the email service. Please keep this page open.'}
          {status === 'activation' && (
            <>
              Email delivery is awaiting activation. You can <a href={draft}>email me directly</a> instead.
            </>
          )}
          {status === 'error' && (
            <>
              Delivery wasn’t confirmed. Try again or <a href={draft}>open an email draft</a>.
            </>
          )}
          {status === 'sent' && 'Thanks! Your message was accepted for delivery.'}
        </div>
      </div>
    </form>
  )
}

export default function Contact() {
  const [copy, setCopy] = useState<'done' | 'failed' | 'idle'>('idle')
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopy('done')
    } catch {
      setCopy('failed')
    }
    setTimeout(() => setCopy('idle'), 3000)
  }
  return (
    <section id="contact" className="section">
      <div className="wrap contact-grid">
        <div>
          <Heading label="05 / Contact">
            Let's Build
            <br />
            <span>Something Great</span>
          </Heading>
          <p>
            Have a project idea, internship opportunity, or something interesting to discuss? I'd love to hear
            from you.
          </p>
          <address>
            <div>
              <a href={'mailto:' + profile.email}>
                <Mail size={19} />
                {profile.email}
              </a>
              <button
                className="icon-button"
                type="button"
                aria-label="Copy email address"
                onClick={copyEmail}
              >
                {copy === 'done' ? <Check size={16} /> : <Copy size={16} />}
              </button>
              <span role="status">
                {copy === 'done'
                  ? 'Email copied'
                  : copy === 'failed'
                    ? 'Select and copy the email address manually.'
                    : ''}
              </span>
            </div>
            <a href={'tel:' + profile.phone.replaceAll(' ', '')}>
              <Phone size={19} />
              {profile.phone}
            </a>
            <a href={profile.github} target="_blank" rel="noreferrer">
              <SiGithub aria-hidden size={19} /> GitHub
            </a>
            <span>
              <MapPin size={19} />
              {profile.location}
            </span>
          </address>
        </div>
        <div data-reveal>
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
