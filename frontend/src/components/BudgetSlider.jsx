import { money } from '../format.js'

const MIN = 500
const MAX = 3000
const STEP = 50
const MIN_GAP = 100 // Keeps both handles visible enough to grab, even on a phone.

// Two native range inputs stacked on one track, so dragging and arrow keys both work.
export function BudgetSlider({ value, onChange, error }) {
  const [low, high] = value
  const position = (amount) => (amount - MIN) / (MAX - MIN)

  return (
    <fieldset className="budget">
      <legend>Budget</legend>
      <p className="budget__value">
        {money(low)} to {money(high)} <span>per month</span>
      </p>
      <div
        className="budget__slider"
        style={{ '--low': position(low), '--high': position(high) }}
      >
        <input
          type="range"
          aria-label="Minimum budget"
          aria-valuetext={`${money(low)} per month`}
          min={MIN}
          max={MAX}
          step={STEP}
          value={low}
          // The handle with room to move stays on top: the high one near the bottom
          // of the range, and this one near the top.
          style={{ zIndex: position(low) > 0.5 ? 2 : 0 }}
          onChange={(event) => onChange([Math.min(Number(event.target.value), high - MIN_GAP), high])}
        />
        <input
          type="range"
          aria-label="Maximum budget"
          aria-valuetext={`${money(high)} per month`}
          min={MIN}
          max={MAX}
          step={STEP}
          value={high}
          style={{ zIndex: 1 }}
          onChange={(event) => onChange([low, Math.max(Number(event.target.value), low + MIN_GAP)])}
        />
      </div>
      <div className="budget__ends" aria-hidden="true">
        <span>{money(MIN)}</span>
        <span>{money(MAX)}</span>
      </div>
      {error && <p className="field__error">{error}</p>}
    </fieldset>
  )
}
