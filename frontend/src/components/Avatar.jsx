import { fullName } from '../format.js'

const TONES = ['#003057', '#0f6b6b', '#6a3d7c', '#a2452c', '#4f6b1f', '#1b5fc1']

export function Avatar({ person, size }) {
  const name = fullName(person)
  const tone = TONES[[...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % TONES.length]
  const initials = `${person.firstName[0] ?? ''}${person.lastName[0] ?? ''}`.toUpperCase()
  return (
    <span className={`avatar avatar--${size}`} style={{ backgroundColor: tone }} aria-hidden="true">
      {initials}
    </span>
  )
}
