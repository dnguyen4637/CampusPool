const LABELS = {
  organizer: 'Organizer',
  member: 'Member',
}

export function StatusTag({ status }) {
  if (!status) return null
  return <span className={`tag tag--${status}`}>{LABELS[status]}</span>
}
