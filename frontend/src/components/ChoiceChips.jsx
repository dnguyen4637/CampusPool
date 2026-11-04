import { useId } from 'react'

// A group of radio buttons styled as chips, so arrow keys work as usual.
export function ChoiceChips({ legend, name, options, value, onChange, error }) {
  const errorId = useId()
  return (
    <fieldset className="choices" aria-describedby={error ? errorId : undefined}>
      <legend>{legend}</legend>
      <div className="choices__options">
        {options.map((option) => (
          <label key={option.value} className={`choice${error ? ' choice--invalid' : ''}`}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              aria-invalid={error ? true : undefined}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  )
}
