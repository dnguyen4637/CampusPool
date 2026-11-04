import { Logo } from './Icons.jsx'
import { SiteFooter } from './Layout.jsx'

const ROPE_ROWS = [60, 140, 220]

function LaneRopes() {
  return (
    <svg className="auth__lanes" viewBox="0 0 640 290" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {ROPE_ROWS.map((y) => (
        <g key={y} strokeWidth="10" strokeLinecap="round" strokeDasharray="0 24">
          <line x1="-6" x2="646" y1={y} y2={y} stroke="#EAAA00" />
          <line x1="6" x2="646" y1={y} y2={y} stroke="#FFFFFF" />
        </g>
      ))}
    </svg>
  )
}

// The shared frame for the logged-out screens.
export function AuthShell({ children }) {
  return (
    <div className="auth">
      <aside className="auth__panel">
        <p className="auth__brand">
          <Logo size={40} />
          Campus Pool
        </p>
        <div className="auth__pitch">
          <p className="auth__headline">Sign together. Pay less.</p>
          <p className="auth__sub">
            Find group signing deals near Georgia Tech and team up with other students to unlock
            them. Groups can save nearly 30% on rent.
          </p>
        </div>
        <LaneRopes />
      </aside>
      <div className="auth__content">
        <main id="main" className="auth__main">
          {children}
        </main>
        <SiteFooter />
      </div>
    </div>
  )
}
