import { useNavigate } from 'react-router-dom'
import PrefsControls from '../components/PrefsControls'

export default function Setup({ mode = 'login' }) {
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">{mode === 'signup' ? 'Signup' : 'Login'}</h1>
      <p className="mt-2 text-sm text-slate-600">
        This is a mocked auth screen for the take-home. Choose role, language, and optionally enable location.
      </p>

      <div className="mt-5">
        <PrefsControls variant="card" />
      </div>

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500"
          onClick={() => navigate('/', { replace: true })}
        >
          Continue
        </button>
        <button
          type="button"
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          onClick={() => navigate('/jobs')}
        >
          Browse jobs
        </button>
      </div>
    </div>
  )
}
