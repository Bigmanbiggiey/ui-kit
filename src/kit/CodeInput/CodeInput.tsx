import { useEffect, useId, useRef, useState, type FormEvent } from 'react'

export interface CodeInputProps {
  /** Visible label, e.g. "Table code". */
  label: string
  /** Hint shown above the boxes, e.g. "Ask your waiter for the 4-digit code on your bill." */
  hint?: string
  length?: number
  /** Check the code. Return true when it's right. Called automatically once every digit is typed. */
  onVerify: (code: string) => boolean | Promise<boolean>
  /** Wrong tries before the input locks. */
  maxAttempts?: number
  /** Shown once locked. */
  lockedMessage?: string
  /** Shown after a correct code. */
  successMessage?: string
  /** Listen for an SMS code with the WebOTP API where supported (Chrome on Android). */
  webOtp?: boolean
  className?: string
}

type Status = 'idle' | 'checking' | 'wrong' | 'ok' | 'locked'

/**
 * A one-time code field that looks like separate boxes but is a single real input, so SMS
 * autofill (`autocomplete="one-time-code"`), paste and screen readers all work. Typing the last
 * digit submits; wrong codes shake and count down the tries left, then the field locks — the
 * "3 wrong tries → blocked" rule from QR table ordering. Optional WebOTP fills the code
 * straight from the SMS on Android. Inspired by @thecreativedudes' restaurant table ordering.
 */
export function CodeInput({
  label,
  hint,
  length = 4,
  onVerify,
  maxAttempts = 3,
  lockedMessage = 'Too many wrong tries. Please ask a staff member for help.',
  successMessage = 'Code accepted.',
  webOtp = false,
  className = '',
}: CodeInputProps) {
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const boxesRef = useRef<HTMLDivElement>(null)
  const otpAbort = useRef<AbortController | null>(null)
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [wrongCount, setWrongCount] = useState(0)
  const disabled = status === 'locked' || status === 'ok' || status === 'checking'

  // WebOTP: fill and submit straight from an SMS ending in "@your-domain #1234".
  useEffect(() => {
    if (!webOtp || !('OTPCredential' in window)) return
    const ac = new AbortController()
    otpAbort.current = ac
    navigator.credentials
      .get({ otp: { transport: ['sms'] }, signal: ac.signal } as CredentialRequestOptions)
      .then((cred) => {
        const code = (cred as (Credential & { code?: string }) | null)?.code
        if (!code || !inputRef.current) return
        setValue(code.replace(/\D/g, '').slice(0, length))
        requestAnimationFrame(() => formRef.current?.requestSubmit())
      })
      .catch(() => {}) // Aborted on submit/unmount, or the visitor dismissed it.
    return () => ac.abort()
  }, [webOtp, length])

  const submit = async (e?: FormEvent) => {
    e?.preventDefault()
    if (value.length !== length || disabled) return
    otpAbort.current?.abort()
    setStatus('checking')
    const ok = await onVerify(value)
    if (ok) {
      setStatus('ok')
      return
    }
    const wrong = wrongCount + 1
    setWrongCount(wrong)
    setValue('')
    boxesRef.current?.animate([{ translate: '0' }, { translate: '-8px' }, { translate: '8px' }, { translate: '-4px' }, { translate: '0' }], { duration: 320 })
    if (wrong >= maxAttempts) {
      setStatus('locked')
    } else {
      setStatus('wrong')
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }

  const left = maxAttempts - wrongCount
  const message =
    status === 'ok' ? successMessage : status === 'locked' ? lockedMessage : status === 'wrong' ? `That code didn't match. ${left} ${left === 1 ? 'try' : 'tries'} left.` : status === 'checking' ? 'Checking…' : ''
  const tone = status === 'ok' ? 'text-emerald-400' : status === 'wrong' || status === 'locked' ? 'text-rose-400' : 'text-white/60'
  const cellTone = status === 'ok' ? 'border-emerald-400 bg-emerald-400/10' : status === 'locked' ? 'border-rose-400/40 opacity-50' : status === 'wrong' ? 'border-rose-400/60' : 'border-white/20'

  return (
    <form ref={formRef} onSubmit={submit} className={className} noValidate>
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-white/60">
          {hint}
        </p>
      )}
      <div ref={boxesRef} className="relative mt-3 inline-flex gap-2">
        {Array.from({ length }, (_, i) => {
          const active = focused && !disabled && (i === value.length || (i === length - 1 && value.length === length))
          return (
            <span
              key={i}
              aria-hidden
              className={`grid size-14 place-items-center rounded-xl border-2 font-mono text-2xl font-bold transition-colors ${cellTone} ${active ? 'border-white! bg-white/10' : ''}`}
            >
              {value[i] ?? (active ? <span className="h-6 w-0.5 animate-pulse bg-white" /> : '')}
            </span>
          )
        })}
        <input
          ref={inputRef}
          id={id}
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern={`\\d{${length}}`}
          maxLength={length}
          required
          value={value}
          disabled={disabled}
          aria-describedby={`${hint ? `${id}-hint ` : ''}${id}-status`}
          aria-invalid={status === 'wrong' || undefined}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, '').slice(0, length)
            setValue(next)
            if (status === 'wrong') setStatus('idle')
            // Submit as soon as the last digit lands (typed, pasted or autofilled).
            if (next.length === length) requestAnimationFrame(() => formRef.current?.requestSubmit())
          }}
          onFocus={(e) => {
            setFocused(true)
            const end = e.target.value.length
            e.target.setSelectionRange(end, end)
          }}
          onBlur={() => setFocused(false)}
          // The real input sits over the boxes, invisible, so taps and long-press paste land on it.
          className="absolute inset-0 h-full w-full cursor-text bg-transparent font-mono text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed"
        />
      </div>
      <p id={`${id}-status`} role="status" className={`mt-3 min-h-6 text-sm ${tone}`}>
        {message}
      </p>
    </form>
  )
}
