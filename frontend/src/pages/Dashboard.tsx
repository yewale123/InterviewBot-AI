import { useQuery } from '@tanstack/react-query'
import { Users, CalendarCheck2, Clock, CheckCircle, Video } from 'lucide-react'
import { format } from 'date-fns'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { candidatesApi, interviewsApi } from '../services/api'
import type { Candidate, Interview } from '../types'

export default function Dashboard() {
  const { data: candidates = [] } = useQuery<Candidate[]>({
    queryKey: ['candidates'],
    queryFn: candidatesApi.list,
  })
  const { data: interviews = [] } = useQuery<Interview[]>({
    queryKey: ['interviews'],
    queryFn: () => interviewsApi.list(),
  })

  const stats = {
    total: candidates.length,
    pending: candidates.filter(c => c.status === 'pending').length,
    scheduled: interviews.filter(i => i.status === 'scheduled').length,
    confirmed: interviews.filter(i => i.status === 'confirmed').length,
  }

  const recent = interviews.slice(0, 8)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of your interview pipeline</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Candidates" value={stats.total}     icon={Users}          color="indigo" />
        <StatCard label="Pending Scheduling" value={stats.pending}   icon={Clock}          color="yellow" />
        <StatCard label="Interviews Scheduled" value={stats.scheduled} icon={CalendarCheck2} color="blue" />
        <StatCard label="Confirmed"           value={stats.confirmed} icon={CheckCircle}    color="green" />
      </div>

      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Interviews</h2>
        </div>
        {recent.length === 0 ? (
          <div className="px-6 py-10 text-center text-gray-400 text-sm">
            No interviews scheduled yet. Go to Scheduler to get started.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recent.map(iv => (
              <div key={iv.id} className="px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-700">
                    {iv.candidate_id}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Interview #{iv.id}</p>
                    <p className="text-xs text-gray-500">
                      Candidate #{iv.candidate_id} • {format(new Date(iv.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {iv.google_meet_link && (
                    <a
                      href={iv.google_meet_link}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-xs text-primary-600 hover:underline"
                    >
                      <Video size={13} /> Meet
                    </a>
                  )}
                  <StatusBadge status={iv.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
