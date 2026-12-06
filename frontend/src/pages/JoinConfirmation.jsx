import { Link, Navigate, useParams } from 'react-router-dom'
import { LoadFallback } from '../components/Feedback.jsx'
import { HelpPanel } from '../components/HelpPanel.jsx'
import { CheckIcon } from '../components/Icons.jsx'
import { ProgressBar } from '../components/ProgressBar.jsx'
import { fullName, longDate, money } from '../format.js'
import { useApi, usePageTitle } from '../hooks.js'

export function JoinConfirmation() {
  const { groupId } = useParams()
  const { data: group, error, reload } = useApi(`/groups/${groupId}`)
  usePageTitle('Joined')

  if (!group) return <LoadFallback error={error} onRetry={reload} label="Loading your group…" />
  if (!group.myJoinDetails) return <Navigate to={`/groups/${group.id}`} replace />

  const { apartment, myJoinDetails: details } = group

  return (
    <div className="page page--narrow">
      <div className="confirmation">
        <span className="confirmation__icon">
          <CheckIcon size={30} />
        </span>
        <h1>You&apos;re in!</h1>
        <p>
          You joined <strong>{group.name}</strong> at {apartment.name}.
        </p>
      </div>

      <section className="card-section" aria-labelledby="progress-title">
        <h2 id="progress-title">Group progress</h2>
        <div className="confirmation__progress">
          <ProgressBar signed={group.signed} needed={group.needed} />
        </div>
        <p className="muted">
          The deal takes {money(apartment.discount)} off monthly rent once the group reaches{' '}
          {group.needed} students by {longDate(apartment.deadline)}.
        </p>
      </section>

      <section className="card-section" aria-labelledby="details-title">
        <h2 id="details-title">What you entered</h2>
        <dl className="facts">
          <div>
            <dt>Name</dt>
            <dd>{fullName(details)}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{details.email}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{details.phone}</dd>
          </div>
          <div>
            <dt>Budget</dt>
            <dd>
              {money(details.budgetMin)} to {money(details.budgetMax)}/month
            </dd>
          </div>
          <div>
            <dt>Floorplan</dt>
            <dd>{details.floorplan}</dd>
          </div>
          <div>
            <dt>Pets</dt>
            <dd>{details.pets === 'yes' ? 'Yes' : 'No'}</dd>
          </div>
          {details.notes && (
            <div>
              <dt>Notes</dt>
              <dd className="member-notes">{details.notes}</dd>
            </div>
          )}
        </dl>
      </section>

      <HelpPanel summary="What can I do next?">
        <ul>
          <li>Go to Profile lists this group under My Groups, with its deadline and progress bar.</li>
          <li>
            Back to {group.name} shows the member list. Select your name to see your entry as it
            appears there, or use Leave group if you change your mind.
          </li>
        </ul>
      </HelpPanel>

      <div className="button-row">
        <Link to="/profile" className="btn btn--primary">
          Go to Profile
        </Link>
        <Link to={`/groups/${group.id}`} className="btn btn--secondary">
          Back to {group.name}
        </Link>
      </div>
    </div>
  )
}
