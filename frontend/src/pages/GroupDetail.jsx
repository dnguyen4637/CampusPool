import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { BackLink } from '../components/BackLink.jsx'
import { ErrorNotice, LoadFallback } from '../components/Feedback.jsx'
import { CheckIcon } from '../components/Icons.jsx'
import { PersonChip, PersonDialog } from '../components/PersonDialog.jsx'
import { ProgressBar } from '../components/ProgressBar.jsx'
import { fullName, longDate, money } from '../format.js'
import { useApi, usePageTitle } from '../hooks.js'
import { useToast } from '../toast.jsx'

function MemberPanel({ group, onLeft }) {
  const showToast = useToast()
  const [leaving, setLeaving] = useState(false)
  const [error, setError] = useState(null)

  async function leave() {
    setLeaving(true)
    setError(null)
    try {
      await api(`/groups/${group.id}/membership`, { method: 'DELETE' })
      showToast(`You left ${group.name}. You can join again anytime.`)
      setLeaving(false)
      onLeft()
    } catch (err) {
      setError(err)
      setLeaving(false)
    }
  }

  return (
    <div className="status-panel status-panel--joined">
      <CheckIcon />
      <div>
        <p className="status-panel__title">You&apos;re a member of this group</p>
        <button type="button" className="btn btn--danger btn--small" disabled={leaving} onClick={leave}>
          {leaving ? 'Leaving…' : 'Leave group'}
        </button>
        {error && <ErrorNotice error={error} />}
      </div>
    </div>
  )
}

function JoinAction({ group, onLeft }) {
  if (group.myStatus === 'member') return <MemberPanel group={group} onLeft={onLeft} />
  if (group.myStatus === 'organizer') {
    return (
      <div className="status-panel status-panel--joined">
        <CheckIcon />
        <div>
          <p className="status-panel__title">You&apos;re the organizer of this group</p>
          <p>You can remove members from the list below.</p>
        </div>
      </div>
    )
  }
  return (
    <Link to={`/groups/${group.id}/join`} className="btn btn--primary btn--wide-mobile">
      Join Group
    </Link>
  )
}

// A row with a Remove button, for the organizer. Removing asks first because
// the organizer can't add someone back.
function ManagedMember({ group, member, onOpen, onRemoved }) {
  const showToast = useToast()
  const [confirming, setConfirming] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState(null)
  const removeButtonRef = useRef(null)
  const wasConfirming = useRef(false)

  // Backing out of the question puts keyboard focus back on Remove.
  useEffect(() => {
    if (wasConfirming.current && !confirming) removeButtonRef.current?.focus()
    wasConfirming.current = confirming
  }, [confirming])

  async function remove() {
    setRemoving(true)
    setError(null)
    try {
      await api(`/groups/${group.id}/members/${member.id}`, { method: 'DELETE' })
      showToast(`${fullName(member)} was removed from ${group.name}.`)
      onRemoved()
    } catch (err) {
      setError(err)
      setRemoving(false)
    }
  }

  return (
    <li className="managed-member">
      <PersonChip person={member} onOpen={onOpen} />
      {confirming ? (
        <div className="managed-member__confirm">
          <span>Remove {member.firstName}?</span>
          <button type="button" className="btn btn--danger btn--small" disabled={removing} onClick={remove}>
            {removing ? 'Removing…' : 'Yes, remove'}
          </button>
          <button
            type="button"
            className="btn btn--quiet btn--small"
            autoFocus
            disabled={removing}
            onClick={() => setConfirming(false)}
          >
            Keep
          </button>
        </div>
      ) : (
        <button
          ref={removeButtonRef}
          type="button"
          className="btn btn--quiet btn--small"
          aria-label={`Remove ${fullName(member)}`}
          onClick={() => setConfirming(true)}
        >
          Remove
        </button>
      )}
      {error && <ErrorNotice error={error} />}
    </li>
  )
}

export function GroupDetail() {
  const { groupId } = useParams()
  const { data: group, error, reload } = useApi(`/groups/${groupId}`)
  const [openPerson, setOpenPerson] = useState(null)
  const membersHeadingRef = useRef(null)
  usePageTitle(group?.name)

  if (!group) return <LoadFallback error={error} onRetry={reload} label="Loading group…" />

  const { apartment } = group
  const remaining = group.needed - group.signed
  const isOrganizer = group.myStatus === 'organizer'
  const roleOf = (person) => {
    const role = person.id === group.organizer.id ? 'Organizer' : 'Member'
    return `${role}, ${group.name}`
  }

  function handleRemoved() {
    // The row that had focus is about to disappear.
    membersHeadingRef.current?.focus()
    reload()
  }

  return (
    <div className="page page--medium">
      <BackLink to={`/apartments/${apartment.id}#groups`}>{apartment.name} Groups</BackLink>
      <h1>{group.name}</h1>
      <p className="group-subtitle">
        At <Link to={`/apartments/${apartment.id}`}>{apartment.name}</Link>
        <span aria-hidden="true"> · </span>
        <span className="deadline">Sign by {longDate(apartment.deadline)}</span>
      </p>

      <div className="group-organizer">
        <span className="group-label">Organizer:</span>
        <PersonChip person={group.organizer} onOpen={setOpenPerson} />
      </div>

      <JoinAction group={group} onLeft={reload} />

      <div className="group-progress">
        <ProgressBar signed={group.signed} needed={group.needed} />
        <p className="muted">
          {remaining} more {remaining === 1 ? 'student' : 'students'} needed to unlock{' '}
          {money(apartment.discount)} off monthly rent.
        </p>
      </div>

      <h2 ref={membersHeadingRef} tabIndex={-1} className="section-title members-title">
        Members ({group.members.length})
      </h2>
      {isOrganizer ? (
        <ul className="member-list member-list--managed">
          {group.members.map((member) =>
            member.id === group.organizer.id ? (
              <li key={member.id} className="managed-member">
                <PersonChip person={member} onOpen={setOpenPerson} />
              </li>
            ) : (
              <ManagedMember
                key={member.id}
                group={group}
                member={member}
                onOpen={setOpenPerson}
                onRemoved={handleRemoved}
              />
            ),
          )}
        </ul>
      ) : (
        <ul className="member-list">
          {group.members.map((member) => (
            <li key={member.id}>
              <PersonChip person={member} onOpen={setOpenPerson} />
            </li>
          ))}
        </ul>
      )}

      <PersonDialog
        person={openPerson}
        role={openPerson ? roleOf(openPerson) : ''}
        onClose={() => setOpenPerson(null)}
      />
    </div>
  )
}
