import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'
import { AuthShell } from '../components/AuthShell.jsx'
import { Field } from '../components/Field.jsx'
import { AlertIcon } from '../components/Icons.jsx'
import { useFocusFirstError, usePageTitle } from '../hooks.js'
import { useToast } from '../toast.jsx'

export function SignUp() {
  usePageTitle('Sign up')
  const { setUser } = useAuth()
  const showToast = useToast()
  const location = useLocation()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const formRef = useRef(null)
  useFocusFirstError(formRef, errors)

  const fieldProps = (name) => ({
    value: form[name],
    error: errors[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
  })

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setErrors({})
    setFormError(null)
    try {
      const { user } = await api('/signup', { method: 'POST', body: form })
      showToast(`Welcome, ${user.firstName}! Your account is ready.`)
      setUser(user) // The router then moves on to the profile page.
    } catch (error) {
      setErrors(error.fieldErrors)
      if (Object.keys(error.fieldErrors).length === 0) setFormError(error.message)
      setSubmitting(false)
    }
  }

  return (
    <AuthShell>
      <h1>Sign up</h1>
      <form ref={formRef} className="form-stack" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="form-error" role="alert">
            <AlertIcon size={18} />
            {formError}
          </p>
        )}
        <div className="field-pair">
          <Field label="First Name" autoComplete="given-name" {...fieldProps('firstName')} />
          <Field label="Last Name" autoComplete="family-name" {...fieldProps('lastName')} />
        </div>
        <Field label="Email" type="email" autoComplete="email" {...fieldProps('email')} />
        <Field label="Phone" type="tel" autoComplete="tel" {...fieldProps('phone')} />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="This is a prototype, so please don't use a real password."
          {...fieldProps('password')}
        />
        <button className="btn btn--primary btn--wide" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="auth__switch">
        Already have an account?{' '}
        <Link to="/login" state={location.state}>
          Login
        </Link>
      </p>
    </AuthShell>
  )
}
