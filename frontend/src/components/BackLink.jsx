import { Link } from 'react-router-dom'
import { ChevronLeftIcon } from './Icons.jsx'

export function BackLink({ to, children }) {
  return (
    <Link to={to} className="back-link">
      <ChevronLeftIcon size={18} />
      {children}
    </Link>
  )
}
