export function ProgressBar({ signed, needed }) {
  const percent = Math.min(100, (signed / needed) * 100)
  return (
    <div className="progress">
      <div
        className="progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={needed}
        aria-valuenow={signed}
        aria-label={`${signed} of ${needed} students signed`}
      >
        <div className="progress__fill" style={{ width: `${percent}%` }} />
      </div>
      <span className="progress__count">
        {signed}/{needed} signed
      </span>
    </div>
  )
}
