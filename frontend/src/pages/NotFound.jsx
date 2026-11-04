import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks.js'

export function NotFound({ message = "We couldn't find that page." }) {
  usePageTitle('Not found')
  return (
    <div className="page page--narrow empty-state">
      <h1>Nothing here</h1>
      <p>{message}</p>
      <Link to="/apartments" className="btn btn--primary">
        Browse apartments
      </Link>
    </div>
  )
}
