import { NotFound } from '../pages/NotFound.jsx'

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="spinner" role="status">
      <span className="spinner__dot" aria-hidden="true" />
      {label}
    </div>
  )
}

export function ErrorNotice({ error, onRetry }) {
  return (
    <div className="notice notice--error" role="alert">
      <p>{error.message}</p>
      {onRetry && (
        <button type="button" className="btn btn--secondary btn--small" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}

// What a page shows until its data has loaded.
export function LoadFallback({ error, onRetry, label }) {
  if (error?.status === 404) return <NotFound message={error.message} />
  return (
    <div className="page">
      {error ? <ErrorNotice error={error} onRetry={onRetry} /> : <Spinner label={label} />}
    </div>
  )
}
