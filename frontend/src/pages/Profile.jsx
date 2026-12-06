import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'
import { Avatar } from '../components/Avatar.jsx'
import { ErrorNotice, Spinner } from '../components/Feedback.jsx'
import { Field } from '../components/Field.jsx'
import { HelpPanel } from '../components/HelpPanel.jsx'
import { ProgressBar } from '../components/ProgressBar.jsx'
import { StatusTag } from '../components/StatusTag.jsx'
import { fullName, shortDate } from '../format.js'
import { useApi, useFocusFirstError, usePageTitle } from '../hooks.js'
import { useToast } from '../toast.jsx'

function EditProfileForm({ onDone }) {
  const { user, setUser } = useAuth()
  const showToast = useToast()
  const [form, setForm] = useState(user)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const formRef = useRef(null)
  useFocusFirstError(formRef, errors)

  const fieldProps = (name) => ({
    value: form[name],
    error: errors[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
  })

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setErrors({})
    setFormError(null)
    try {
      const { user: updated } = await api('/me', { method: 'PATCH', body: form })
      setUser(updated)
      showToast('Profile updated.')
      onDone()
    } catch (error) {
      setErrors(error.fieldErrors)
      if (Object.keys(error.fieldErrors).length === 0) setFormError(error.message)
      setSaving(false)
    }
  }

  return (
    <form ref={formRef} className="form-stack profile-form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="form-error" role="alert">
          {formError}
        </p>
      )}
      <div className="field-pair">
        <Field label="First Name" autoComplete="given-name" autoFocus {...fieldProps('firstName')} />
        <Field label="Last Name" autoComplete="family-name" {...fieldProps('lastName')} />
      </div>
      <Field label="Email" type="email" autoComplete="email" {...fieldProps('email')} />
      <Field label="Phone" type="tel" autoComplete="tel" {...fieldProps('phone')} />
      <div className="button-row">
        <button className="btn btn--primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" className="btn btn--danger" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  )
}

function ProfileCard() {
  const { user, setUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [logoutError, setLogoutError] = useState(null)
  const editButtonRef = useRef(null)
  const wasEditing = useRef(false)

  // When the form closes, put keyboard focus back on the button that opened it.
  useEffect(() => {
    if (wasEditing.current && !editing) editButtonRef.current?.focus()
    wasEditing.current = editing
  }, [editing])

  async function logOut() {
    setLogoutError(null)
    try {
      await api('/logout', { method: 'POST' })
      setUser(null)
    } catch (error) {
      setLogoutError(error)
    }
  }

  return (
    <section className="profile-card" aria-label="Your details">
      <Avatar person={user} size="large" />
      {editing ? (
        <EditProfileForm onDone={() => setEditing(false)} />
      ) : (
        <div className="profile-card__details">
          <p className="profile-card__name">{fullName(user)}</p>
          <p>{user.email}</p>
          <p>{user.phone}</p>
          <div className="button-row">
            <button
              ref={editButtonRef}
              type="button"
              className="btn btn--secondary btn--small"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
            <button type="button" className="btn btn--quiet btn--small" onClick={logOut}>
              Log out
            </button>
          </div>
          {logoutError && <ErrorNotice error={logoutError} />}
        </div>
      )}
    </section>
  )
}

function MyGroupCard({ group }) {
  const photo = group.apartment.photos[0]
  return (
    <Link to={`/groups/${group.id}`} className="my-group">
      <div className="my-group__body">
        <h3>{group.name}</h3>
        <StatusTag status={group.myStatus} />
        <p className="deadline">Sign by {shortDate(group.apartment.deadline)}</p>
        <ProgressBar signed={group.signed} needed={group.needed} />
      </div>
      <div className="my-group__photo">
        <img src={photo.src} alt={photo.alt} width="1000" height="750" loading="lazy" />
        <span className="my-group__apt">{group.apartment.name}</span>
      </div>
    </Link>
  )
}

function MyGroupsHelp({ empty }) {
  return (
    <div className="my-groups-help">
      <HelpPanel summary="What's in My Groups?">
        <ul>
          <li>Groups you join or organize show up here.</li>
          <li>
            Each card shows your role, the deadline to sign, and how many students the group has
            out of the number its deal needs.
          </li>
          <li>
            {empty
              ? 'To add one, open Apartments, pick a listing, open a group, and select Join Group.'
              : 'Open a card to see the members, or to leave a group you joined.'}
          </li>
        </ul>
      </HelpPanel>
    </div>
  )
}

function MyGroups() {
  const { data, error, reload } = useApi('/me/groups')
  if (error) return <ErrorNotice error={error} onRetry={reload} />
  if (!data) return <Spinner label="Loading your groups…" />
  if (data.groups.length === 0) {
    return (
      <>
        <MyGroupsHelp empty />
        <div className="empty-state empty-state--card">
          <p>You&apos;re not in any groups yet. Find an apartment with a deal, then join a group.</p>
          <Link to="/apartments" className="btn btn--primary">
            Browse apartments
          </Link>
        </div>
      </>
    )
  }
  return (
    <>
      <MyGroupsHelp empty={false} />
      <div className="my-groups">
        {data.groups.map((group) => (
          <MyGroupCard key={group.id} group={group} />
        ))}
      </div>
    </>
  )
}

export function Profile() {
  usePageTitle('Profile')
  return (
    <div className="page page--medium">
      <h1>Profile</h1>
      <ProfileCard />
      <h2 className="section-title">My Groups</h2>
      <MyGroups />
    </div>
  )
}
