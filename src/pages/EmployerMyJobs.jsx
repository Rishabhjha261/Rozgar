import JobCard from '../components/JobCard'
import { useJobsStore } from '../store/jobsStore'

export default function EmployerMyJobs() {
  const postedJobs = useJobsStore((s) => s.postedJobs)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">My Jobs (Employer)</h1>
      <p className="mt-2 text-sm text-slate-600">Jobs you posted in this prototype (stored in localStorage).</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {postedJobs.length ? (
          postedJobs.map((job) => <JobCard key={job.id} job={job} />)
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
            No posted jobs yet. Go to “Post Job”.
          </div>
        )}
      </div>
    </div>
  )
}
