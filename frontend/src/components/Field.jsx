import { useId } from 'react'

export function Field({ as: Control = 'input', label, error, hint, ...inputProps }) {
  const id = useId()
  const messageId = `${id}-message`
  return (
    <div className={`field${error ? ' field--invalid' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        {...inputProps}
      />
      {error ? (
        <p className="field__error" id={messageId}>
          {error}
        </p>
      ) : (
        hint && (
          <p className="field__hint" id={messageId}>
            {hint}
          </p>
        )
      )}
    </div>
  )
}
