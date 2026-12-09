import { useState, type FormEvent, type ReactNode } from 'react'
import { FaBookOpen, FaCheck, FaLock, FaPaperPlane, FaRedo, FaSpinner } from 'react-icons/fa'
import { GOOGLE_SCRIPT_URL } from '../config'
import { form as copy } from '../content'
import { formatPhone, normalizePhone } from '../lib/phone'
import { trackLead } from '../lib/pixel'
import { Star, btnPrimary } from './ui'

type Fields = { name: string; age: string; phone: string; district: string }
type FieldName = keyof Fields
type Errors = Partial<Record<FieldName, string>>
type Status = 'idle' | 'sending' | 'success' | 'error'

const AGES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12+']
const EMPTY: Fields = { name: '', age: '', phone: '', district: '' }

// Xatolar tartibi = formadagi maydonlar tartibi (birinchi xatoli maydonga fokus beriladi)
function validate(f: Fields): Errors {
  const errors: Errors = {}
  if (f.name.trim().length < 3) errors.name = 'Ism va familiyangizni kiriting'
  if (!f.age) errors.age = 'Farzandingiz yoshini tanlang'
  if (f.phone.length !== 9) errors.phone = "Raqamni to'liq kiriting, masalan: 90 123 45 67"
  if (f.district.trim().length < 2) errors.district = 'Qaysi tumanda yashashingizni yozing'
  return errors
}

const inputBase =
  'w-full rounded-2xl border-[3px] bg-cream px-4 py-3.5 text-base font-bold text-ink placeholder:font-semibold placeholder:text-ink/35 focus:ring-4 focus:ring-sun/70 focus:outline-none'

export function LeadPage() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-grape px-4 pt-10 pb-12 sm:pt-16">
      {/* Fondagi bezaklar */}
      <div aria-hidden="true">
        <div className="absolute -top-16 -right-16 size-52 rounded-full bg-white/10" />
        <div className="absolute top-1/2 -left-24 size-64 rounded-full bg-white/10" />
        <div className="absolute -right-10 bottom-10 size-32 rounded-full bg-bubble/25" />
        <Star className="absolute top-8 left-6 size-7 animate-twinkle text-sun" />
        <Star className="absolute top-24 right-6 size-5 animate-twinkle text-bubble [animation-delay:0.7s]" />
        <Star className="absolute bottom-16 left-8 size-6 animate-twinkle text-mint [animation-delay:1.4s]" />
        <span className="absolute top-40 left-1/4 size-2 rounded-full bg-sun" />
        <span className="absolute right-1/4 bottom-40 size-3 rounded-full bg-mint" />
      </div>

      <div className="relative mx-auto w-full max-w-lg">
        <div className="text-center">
          <span className="inline-flex -rotate-2 items-center gap-2 rounded-full border-2 border-ink bg-sun px-4 py-1.5 text-sm font-extrabold text-ink uppercase shadow-sticker-sm">
            <FaBookOpen aria-hidden="true" />
            {copy.kicker}
          </span>
          <h1 className="mt-5 font-display text-[2rem] leading-tight font-extrabold text-white sm:text-4xl">
            {copy.title}
          </h1>
          <p className="mx-auto mt-3 max-w-md font-semibold text-white/85">{copy.text}</p>
        </div>

        <div className="mt-8">
          <LeadForm />
        </div>
      </div>
    </main>
  )
}

async function sendToSheet(payload: Record<string, string>) {
  if (!GOOGLE_SCRIPT_URL) {
    // Lokal sinash: URL hali qo'yilmagan bo'lsa, formani muvaffaqiyatli deb ko'rsatamiz
    if (import.meta.env.DEV) {
      console.warn('[dev] GOOGLE_SCRIPT_URL bo\'sh (src/config.ts). Ariza jadvalga yuborilmadi:', payload)
      return
    }
    throw new Error('GOOGLE_SCRIPT_URL sozlanmagan')
  }
  // Content-Type bermaymiz (text/plain): Apps Script CORS preflight'ni qo'llamaydi
  const res = await fetch(GOOGLE_SCRIPT_URL, { method: 'POST', body: JSON.stringify(payload) })
  const data: unknown = await res.json().catch(() => null)
  if (!res.ok || !data || (data as { ok?: boolean }).ok !== true) {
    throw new Error(`Google Sheets javobi: ${res.status} ${JSON.stringify(data)}`)
  }
}

function LeadForm() {
  const [fields, setFields] = useState<Fields>(EMPTY)
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [honeypot, setHoneypot] = useState('')

  const errors = validate(fields)
  const errorFor = (name: FieldName) => (submitted || touched[name] ? errors[name] : undefined)

  const set = (name: FieldName, value: string) => {
    setFields((prev) => ({ ...prev, [name]: value }))
    if (status === 'error') setStatus('idle')
  }
  const touch = (name: FieldName) => setTouched((prev) => ({ ...prev, [name]: true }))

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitted(true)

    const firstInvalid = (Object.keys(errors) as FieldName[])[0]
    if (firstInvalid) {
      document.getElementById(firstInvalid === 'age' ? `age-${AGES[0]}` : firstInvalid)?.focus()
      return
    }

    setStatus('sending')
    try {
      await sendToSheet({
        name: fields.name.trim(),
        age: fields.age,
        phone: `+998${fields.phone}`,
        district: fields.district.trim(),
        website: honeypot,
      })
      trackLead()
      setStatus('success')
    } catch (err) {
      console.error(err)
      setStatus('error')
    }
  }

  function reset() {
    setFields(EMPTY)
    setTouched({})
    setSubmitted(false)
    setStatus('idle')
  }

  const card = 'rounded-[2rem] border-[3px] border-ink bg-white p-5 shadow-sticker-lg sm:p-7'

  if (status === 'success') {
    return (
      <div className={`${card} text-center`} role="status">
        <div className="mx-auto grid size-20 animate-pop-in place-items-center rounded-full border-[3px] border-ink bg-mint text-4xl text-white shadow-sticker">
          <FaCheck aria-hidden="true" />
        </div>
        <h3 className="mt-5 font-display text-2xl leading-tight font-extrabold">{copy.successTitle}</h3>
        <p className="mt-2 font-semibold text-ink/70">{copy.successText}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-grape underline underline-offset-4"
        >
          <FaRedo aria-hidden="true" />
          {copy.successAgain}
        </button>
      </div>
    )
  }

  const sending = status === 'sending'

  return (
    <form onSubmit={handleSubmit} noValidate className={`${card} space-y-5`}>
      {/* 1. Ism-familiya */}
      <Field n={1} color="bg-coral" label="Ism va familiyangiz" htmlFor="name" error={errorFor('name')}>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          autoCapitalize="words"
          enterKeyHint="next"
          maxLength={80}
          placeholder="Masalan: Dilnoza Karimova"
          value={fields.name}
          onChange={(e) => set('name', e.target.value)}
          onBlur={() => touch('name')}
          aria-invalid={!!errorFor('name')}
          aria-describedby={errorFor('name') ? 'name-error' : undefined}
          className={`${inputBase} ${errorFor('name') ? 'border-danger' : 'border-ink'}`}
        />
      </Field>

      {/* 2. Farzandining yoshi */}
      <fieldset aria-describedby={errorFor('age') ? 'age-error' : undefined}>
        <legend className="flex items-center gap-2 font-display text-lg font-extrabold">
          <NumberBadge n={2} color="bg-sun" />
          Farzandingiz necha yoshda?
        </legend>
        <div className="mt-2.5 grid grid-cols-6 gap-2">
          {AGES.map((age) => (
            <label key={age} className="relative">
              <input
                id={`age-${age}`}
                type="radio"
                name="age"
                value={age}
                checked={fields.age === age}
                onChange={() => {
                  set('age', age)
                  touch('age')
                }}
                className="peer sr-only"
              />
              <span
                className={`grid h-11 cursor-pointer place-items-center rounded-2xl border-[3px] bg-cream font-display text-lg font-extrabold transition peer-checked:-translate-y-0.5 peer-checked:bg-sun peer-checked:shadow-sticker-sm peer-focus-visible:ring-4 peer-focus-visible:ring-sun/70 ${errorFor('age') ? 'border-danger' : 'border-ink'}`}
              >
                {age}
              </span>
            </label>
          ))}
        </div>
        <ErrorText id="age-error" message={errorFor('age')} />
      </fieldset>

      {/* 3. Telefon raqami */}
      <Field n={3} color="bg-mint" label="Telefon raqamingiz" htmlFor="phone" error={errorFor('phone')}>
        <div
          className={`flex overflow-hidden rounded-2xl border-[3px] bg-cream focus-within:ring-4 focus-within:ring-sun/70 ${errorFor('phone') ? 'border-danger' : 'border-ink'}`}
        >
          <span className="flex items-center border-r-[3px] border-ink bg-sun-soft px-3 font-extrabold">+998</span>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            enterKeyHint="next"
            placeholder="90 123 45 67"
            value={formatPhone(fields.phone)}
            onChange={(e) => set('phone', normalizePhone(e.target.value))}
            onBlur={() => touch('phone')}
            aria-invalid={!!errorFor('phone')}
            aria-describedby={errorFor('phone') ? 'phone-error' : undefined}
            className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-base font-bold tracking-wide placeholder:font-semibold placeholder:text-ink/35 focus:outline-none"
          />
        </div>
      </Field>

      {/* 4. Tuman */}
      <Field n={4} color="bg-sky" label="Qaysi tumanda yashaysiz?" htmlFor="district" error={errorFor('district')}>
        <input
          id="district"
          name="district"
          type="text"
          autoComplete="address-level2"
          autoCapitalize="words"
          enterKeyHint="send"
          maxLength={80}
          placeholder="Masalan: Chilonzor tumani"
          value={fields.district}
          onChange={(e) => set('district', e.target.value)}
          onBlur={() => touch('district')}
          aria-invalid={!!errorFor('district')}
          aria-describedby={errorFor('district') ? 'district-error' : undefined}
          className={`${inputBase} ${errorFor('district') ? 'border-danger' : 'border-ink'}`}
        />
      </Field>

      {/* Botlar uchun tuzoq: odamlar bu maydonni ko'rmaydi */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="absolute left-[-9999px] size-px opacity-0"
      />

      {status === 'error' && (
        <p role="alert" className="rounded-2xl border-2 border-danger bg-coral-soft px-4 py-3 text-sm font-bold text-danger">
          {copy.error}
        </p>
      )}

      <button type="submit" disabled={sending} className={`${btnPrimary} w-full`}>
        {sending ? (
          <>
            <FaSpinner className="animate-spin" aria-hidden="true" />
            {copy.sending}
          </>
        ) : (
          <>
            {copy.submit}
            <FaPaperPlane aria-hidden="true" />
          </>
        )}
      </button>

      <p className="flex items-start justify-center gap-1.5 text-center text-xs font-bold text-ink/55">
        <FaLock className="mt-0.5 shrink-0" aria-hidden="true" />
        {copy.privacy}
      </p>
    </form>
  )
}

function NumberBadge({ n, color }: { n: number; color: string }) {
  return (
    <span
      className={`grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink text-sm font-extrabold text-ink ${color}`}
      aria-hidden="true"
    >
      {n}
    </span>
  )
}

function ErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="mt-1.5 text-sm font-bold text-danger">
      {message}
    </p>
  )
}

function Field({
  n,
  color,
  label,
  htmlFor,
  error,
  children,
}: {
  n: number
  color: string
  label: string
  htmlFor: string
  error?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2.5 flex items-center gap-2 font-display text-lg font-extrabold">
        <NumberBadge n={n} color={color} />
        {label}
      </label>
      {children}
      <ErrorText id={`${htmlFor}-error`} message={error} />
    </div>
  )
}
