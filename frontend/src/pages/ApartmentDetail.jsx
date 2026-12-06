import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar.jsx'
import { BackLink } from '../components/BackLink.jsx'
import { LoadFallback } from '../components/Feedback.jsx'
import { HelpPanel } from '../components/HelpPanel.jsx'
import { ChevronDownIcon, ChevronRightIcon } from '../components/Icons.jsx'
import { ProgressBar } from '../components/ProgressBar.jsx'
import { StatusTag } from '../components/StatusTag.jsx'
import { fullName, longDate, money } from '../format.js'
import { useApi, usePageTitle } from '../hooks.js'
import { apartmentSearchPath } from '../lastSearch.js'

function Gallery({ photos }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const active = photos[activeIndex]
  return (
    <div className="gallery">
      <img className="gallery__main" src={active.src} alt={active.alt} width="1000" height="750" />
      <div className="gallery__thumbs">
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            className="gallery__thumb"
            aria-label={`Show photo: ${photo.alt}`}
            aria-pressed={index === activeIndex}
            onClick={() => setActiveIndex(index)}
          >
            <img src={photo.src} alt="" width="1000" height="750" />
          </button>
        ))}
      </div>
    </div>
  )
}

function DealBox({ apartment }) {
  const groupCount = apartment.groups.length
  return (
    <section className="deal" aria-labelledby="deal-title">
      <h2 id="deal-title" className="deal__label">
        Group deal
      </h2>
      <p className="deal__terms">
        {money(apartment.discount)} off monthly rent if {apartment.studentsNeeded}+ students sign
        together by <span className="deadline">{longDate(apartment.deadline)}</span>
      </p>
      <p className="deal__price">
        <strong>{money(apartment.dealRent)}/month</strong> with the deal
      </p>
      <p className="muted">
        Saves you {money(apartment.discount * 12)} over a 12-month lease.
      </p>
      <a href="#groups" className="btn btn--secondary deal__jump">
        See {groupCount} {groupCount === 1 ? 'group' : 'groups'}
        <ChevronDownIcon size={18} />
      </a>
    </section>
  )
}

function GroupCard({ group }) {
  return (
    <Link to={`/groups/${group.id}`} className="group-card">
      <div className="group-card__heading">
        <h3>{group.name}</h3>
        <StatusTag status={group.myStatus} />
      </div>
      <ProgressBar signed={group.signed} needed={group.needed} />
      <p className="group-card__organizer">
        <span className="muted">Organizer:</span>
        <Avatar person={group.organizer} size="small" />
        {fullName(group.organizer)}
        {group.organizer.isYou && ' (you)'}
      </p>
      <span className="group-card__arrow">
        <ChevronRightIcon />
      </span>
    </Link>
  )
}

export function ApartmentDetail() {
  const { apartmentId } = useParams()
  const { hash } = useLocation()
  const { data: apartment, error, reload } = useApi(`/apartments/${apartmentId}`)
  usePageTitle(apartment?.name)

  // Coming back from a group page lands on the list of groups.
  useEffect(() => {
    if (apartment && hash === '#groups') document.getElementById('groups')?.scrollIntoView()
  }, [apartment, hash])

  if (!apartment) return <LoadFallback error={error} onRetry={reload} label="Loading apartment…" />

  return (
    <div className="page">
      <BackLink to={apartmentSearchPath()}>Apt Search</BackLink>
      <div className="apt-top">
        <Gallery key={apartment.id} photos={apartment.photos} />
        <div className="apt-info">
          <h1>{apartment.name}</h1>
          <p className="muted">{apartment.address}</p>
          <dl className="facts">
            <div>
              <dt>Rent</dt>
              <dd>{money(apartment.rent)}/month per person</dd>
            </div>
            <div>
              <dt>Distance</dt>
              <dd>{apartment.distanceMiles} mi from GT</dd>
            </div>
            <div>
              <dt>Floorplans</dt>
              <dd>{apartment.floorplans.join(', ')}</dd>
            </div>
            <div>
              <dt>Pets</dt>
              <dd>{apartment.petsAllowed ? 'Allowed' : 'Not allowed'}</dd>
            </div>
            <div>
              <dt>Amenities</dt>
              <dd>{apartment.amenities.join(', ')}</dd>
            </div>
          </dl>
          <DealBox apartment={apartment} />
        </div>
      </div>

      <section id="groups" className="groups-section" aria-labelledby="groups-title">
        <h2 id="groups-title" className="section-title">
          Groups
        </h2>
        <p className="page-intro">
          These students plan to sign together. Open a group to see who&apos;s in it and join.
        </p>
        <HelpPanel summary="How do I pick a group?">
          <ul>
            <li>
              Each group counts toward the deal on its own: a group needs {apartment.studentsNeeded}{' '}
              students by {longDate(apartment.deadline)} for {money(apartment.discount)} off the{' '}
              {money(apartment.rent)} monthly rent, which makes it {money(apartment.dealRent)}.
            </li>
            <li>The bar on each card shows how many students are in that group so far.</li>
            <li>
              You&apos;ll pick a floorplan when you join. This apartment offers{' '}
              {apartment.floorplans.join(', ')} (bedrooms and bathrooms, so 4B2B is 4 bedrooms and 2
              bathrooms).
            </li>
            <li>
              Open a card to see the group&apos;s members and join. Groups you&apos;re already in are
              tagged Member or Organizer.
            </li>
          </ul>
        </HelpPanel>
        <div className="group-list">
          {apartment.groups.map((group) => (
            <GroupCard key={group.id} group={group} />
          ))}
        </div>
      </section>
    </div>
  )
}
