import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'
import { AuthShell } from '../components/AuthShell.jsx'
import { Field } from '../components/Field.jsx'
import { AlertIcon } from '../components/Icons.jsx'
import { useFocusFirstError, usePageTitle } from '../hooks.js'

// The same login is defined in backend/api/dummy_data.py.
const DEMO_EMAIL = 'demo@gatech.edu'
const DEMO_PASSWORD = 'campuspool'

export function Login() {
  usePageTitle('Login')
  const { setUser } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const formRef = useRef(null)
  const loginButtonRef = useRef(null)
  useFocusFirstError(formRef, errors)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setErrors({})
    setFormError(null)
    try {
      const { user } = await api('/login', { method: 'POST', body: { email, password } })
      setUser(user) // The router then moves on to the profile page.
    } catch (error) {
      setErrors(error.fieldErrors)
      if (Object.keys(error.fieldErrors).length === 0) setFormError(error.message)
      setSubmitting(false)
    }
  }

  function fillDemoAccount() {
    setEmail(DEMO_EMAIL)
    setPassword(DEMO_PASSWORD)
    setErrors({})
    setFormError(null)
    loginButtonRef.current?.focus()
  }

  return (
    <AuthShell>
      <h1>Login</h1>
      <form ref={formRef} className="form-stack" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="form-error" role="alert">
            <AlertIcon size={18} />
            {formError}
          </p>
        )}
        <Field
          label="Email"
          type="email"
          autoComplete="username"
          value={email}
          error={errors.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          error={errors.password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button ref={loginButtonRef} className="btn btn--primary btn--wide" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Login'}
        </button>
      </form>
      <p className="auth__switch">
        Need an account?{' '}
        <Link to="/signup" state={location.state}>
          Sign up
        </Link>
      </p>
      <section className="demo-box" aria-labelledby="demo-title">
        <h2 id="demo-title">Testing this prototype?</h2>
        <p>Use the demo account, which already has profile details and groups.</p>
        <dl className="demo-box__login">
          <div>
            <dt>Email</dt>
            <dd>{DEMO_EMAIL}</dd>
          </div>
          <div>
            <dt>Password</dt>
            <dd>{DEMO_PASSWORD}</dd>
          </div>
        </dl>
        <button type="button" className="btn btn--secondary btn--small" onClick={fillDemoAccount}>
          Fill in demo account
        </button>
      </section>
    </AuthShell>
  )
}
