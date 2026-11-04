import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'
import { BackLink } from '../components/BackLink.jsx'
import { BudgetSlider } from '../components/BudgetSlider.jsx'
import { ChoiceChips } from '../components/ChoiceChips.jsx'
import { LoadFallback } from '../components/Feedback.jsx'
import { Field } from '../components/Field.jsx'
import { AlertIcon, CheckIcon } from '../components/Icons.jsx'
import { money } from '../format.js'
import { useApi, useFocusFirstError, usePageTitle } from '../hooks.js'

const PET_OPTIONS = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
]

function BudgetFit({ apartment, maxBudget }) {
  const fits = apartment.dealRent <= maxBudget
  return (
    <p className={`budget-fit ${fits ? 'budget-fit--good' : 'budget-fit--warn'}`}>
      {fits ? <CheckIcon size={18} /> : <AlertIcon size={18} />}
      <span>
        {apartment.name} is {money(apartment.dealRent)}/month with the deal,{' '}
        {fits ? 'which fits your budget.' : 'which is above your budget.'}
      </span>
    </p>
  )
}

function JoinForm({ group }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [contact, setContact] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
  })
  const [budget, setBudget] = useState([800, 1400])
  const [floorplan, setFloorplan] = useState(null)
  const [pets, setPets] = useState(null)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const formRef = useRef(null)
  useFocusFirstError(formRef, errors)

  const { apartment } = group
  const fieldProps = (name) => ({
    value: contact[name],
    error: errors[name],
    onChange: (event) => setContact({ ...contact, [name]: event.target.value }),
  })

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setErrors({})
    setFormError(null)
    try {
      await api(`/groups/${group.id}/membership`, {
        method: 'POST',
        body: { ...contact, budgetMin: budget[0], budgetMax: budget[1], floorplan, pets },
      })
      navigate(`/groups/${group.id}/confirmation`, { replace: true })
    } catch (error) {
      const hasFieldErrors = Object.keys(error.fieldErrors).length > 0
      setErrors(error.fieldErrors)
      setFormError(hasFieldErrors ? 'Please fix the fields marked in red.' : error.message)
      setSubmitting(false)
    }
  }

  return (
    <form ref={formRef} className="form-stack" onSubmit={handleSubmit} noValidate>
      <p className="page-intro">
        We filled this in from your profile, and the group will see it. Change anything you like, then join.
      </p>
      <div className="field-pair">
        <Field label="First Name" autoComplete="given-name" {...fieldProps('firstName')} />
        <Field label="Last Name" autoComplete="family-name" {...fieldProps('lastName')} />
      </div>
      <Field label="Email" type="email" autoComplete="email" {...fieldProps('email')} />
      <Field label="Phone" type="tel" autoComplete="tel" {...fieldProps('phone')} />

      <h2 className="section-title">Preferences</h2>
      <BudgetSlider value={budget} onChange={setBudget} error={errors.budget} />
      <BudgetFit apartment={apartment} maxBudget={budget[1]} />
      <ChoiceChips
        legend="Floorplan"
        name="floorplan"
        options={apartment.floorplans.map((plan) => ({ value: plan, label: plan }))}
        value={floorplan}
        onChange={setFloorplan}
        error={errors.floorplan}
      />
      <ChoiceChips
        legend="Pets"
        name="pets"
        options={PET_OPTIONS}
        value={pets}
        onChange={setPets}
        error={errors.pets}
      />
      {pets === 'yes' && !apartment.petsAllowed && (
        <p className="budget-fit budget-fit--warn">
          <AlertIcon size={18} />
          <span>{apartment.name} doesn&apos;t allow pets, so check with the organizer.</span>
        </p>
      )}

      {formError && (
        <p className="form-error" role="alert">
          <AlertIcon size={18} />
          {formError}
        </p>
      )}
      <div className="button-row">
        <button className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Joining…' : 'Join Group'}
        </button>
        <Link to={`/groups/${group.id}`} className="btn btn--danger">
          Cancel
        </Link>
      </div>
    </form>
  )
}

export function JoinGroup() {
  const { groupId } = useParams()
  const { data: group, error, reload } = useApi(`/groups/${groupId}`)
  usePageTitle(group ? `Join ${group.name}` : 'Join group')

  if (!group) return <LoadFallback error={error} onRetry={reload} label="Loading form…" />
  // Already in the group, so there's nothing to fill in.
  if (group.myStatus) return <Navigate to={`/groups/${group.id}`} replace />

  return (
    <div className="page page--narrow">
      <BackLink to={`/groups/${group.id}`}>{group.name}</BackLink>
      <h1>Join {group.name}</h1>
      <JoinForm group={group} />
    </div>
  )
}
