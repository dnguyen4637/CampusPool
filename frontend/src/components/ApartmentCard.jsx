import { Link } from 'react-router-dom'
import { money, shortDate } from '../format.js'

export function ApartmentCard({ apartment }) {
  const photo = apartment.photos[0]
  return (
    <Link to={`/apartments/${apartment.id}`} className="apt-card">
      <div className="apt-card__photo">
        <img src={photo.src} alt={photo.alt} width="1000" height="750" loading="lazy" />
        <span className="apt-card__badge">Save {money(apartment.discount)}/mo</span>
      </div>
      <div className="apt-card__body">
        <h2 className="apt-card__name">{apartment.name}</h2>
        <p className="apt-card__price">
          <strong>{money(apartment.dealRent)}/mo</strong>{' '}
          <s aria-label={`regular rent ${money(apartment.rent)}`}>{money(apartment.rent)}</s>
        </p>
        <p className="apt-card__meta">
          <span className="deadline">Sign by {shortDate(apartment.deadline)}</span>
          <span className="muted">{apartment.distanceMiles} mi</span>
        </p>
      </div>
    </Link>
  )
}
