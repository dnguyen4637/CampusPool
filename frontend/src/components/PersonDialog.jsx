import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import { fullName, money } from '../format.js'
import { Avatar } from './Avatar.jsx'

export function PersonChip({ person, onOpen }) {
  return (
    <button type="button" className="person-chip" onClick={() => onOpen(person)}>
      <Avatar person={person} size="small" />
      {fullName(person)}
      {person.isYou && <span className="person-chip__you">(you)</span>}
    </button>
  )
}

// Stays mounted so the browser can return focus to the chip that opened it.
export function PersonDialog({ person, role, onClose }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (person && !dialog.open) dialog.showModal()
    if (!person && dialog.open) dialog.close()
  }, [person])

  return (
    <dialog
      ref={dialogRef}
      className="person-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // A click on the dimmed backdrop lands on the dialog element itself.
        if (event.target === dialogRef.current) dialogRef.current.close()
      }}
    >
      {person && (
        <div className="person-dialog__body">
          <div className="person-dialog__heading">
            <Avatar person={person} size="large" />
            <div>
              <h2 id={titleId}>
                {fullName(person)}
                {person.isYou && ' (you)'}
              </h2>
              <p className="muted">{role}</p>
            </div>
          </div>
          {person.year && (
            <p>
              {person.year} · {person.major}
            </p>
          )}
          <h3>Looking for</h3>
          <dl className="facts">
            <div>
              <dt>Budget</dt>
              <dd>
                {money(person.budgetMin)} to {money(person.budgetMax)}/month
              </dd>
            </div>
            <div>
              <dt>Floorplan</dt>
              <dd>{person.floorplan}</dd>
            </div>
            <div>
              <dt>Pets</dt>
              <dd>{person.pets ? 'Yes' : 'No'}</dd>
            </div>
          </dl>
          {person.notes && (
            <section>
              <h3>Additional Notes</h3>
              <p className="member-notes">{person.notes}</p>
            </section>
          )}
          <div className="button-row">
            {person.isYou && (
              <Link to="/profile" className="btn btn--secondary">
                Go to your profile
              </Link>
            )}
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => dialogRef.current.close()}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
