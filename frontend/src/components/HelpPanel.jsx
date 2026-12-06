// A closed-by-default explainer. Native <details> gives keyboard and screen
// reader support for free.
export function HelpPanel({ summary, children }) {
  return (
    <details className="help">
      <summary>{summary}</summary>
      <div className="help__body">{children}</div>
    </details>
  )
}
