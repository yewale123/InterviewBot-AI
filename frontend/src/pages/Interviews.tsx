import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Send, X, Video, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { interviewsApi, slotsApi, candidatesApi, recruitersApi } from '../services/api'
import type { Interview, Candidate, Recruiter, InterviewSlot } from '../types'
import StatusBadge from '../components/StatusBadge'

export default function Interviews() {
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')

  const { data: interviews = [], isLoading } = useQuery<Interview[]>({
    queryKey: ['interviews', statusFilter],
    queryFn: () => interviewsApi.list(statusFilter || undefined),
  })
  const { data: candidates = [] } = useQuery<Candidate[]>({
    queryKey: ['candidates'],
    queryFn: candidatesApi.list,
  })
  const { data: recruiters = [] } = useQuery<Recruiter[]>({
    queryKey: ['recruiters'],
    queryFn: recruitersApi.list,
  })
  const { data: slots = [] } = useQuery<InterviewSlot[]>({
    queryKey: ['slots'],
    queryFn: () => slotsApi.list(),
  })

  const sendMut = useMutation({
    mutationFn: interviewsApi.sendInvitation,
    onSuccess: () => {
      toast.success('Invitation email sent')
      qc.invalidateQueries({ queryKey: ['interviews'] })
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? 'Failed to send'),
  })

  const cancelMut = useMutation({
    mutationFn: interviewsApi.cancel,
    onSuccess: () => {
      toast.success('Interview cancelled')
      qc.invalidateQueries({ queryKey: ['interviews'] })
      qc.invalidateQueries({ queryKey: ['candidates'] })
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? 'Failed to cancel'),
  })

  const candidateMap = Object.fromEntries(candidates.map(c => [c.id, c]))
  const recruiterMap = Object.fromEntries(recruiters.map(r => [r.id, r]))
  const slotMap = Object.fromEntries(slots.map(s => [s.id, s]))

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Interviews</h1>
          <p className="text-sm text-gray-500 mt-1">{interviews.length} interview(s) found</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
          <button
            className="btn-secondary"
            onClick={() => qc.invalidateQueries({ queryKey: ['interviews'] })}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Candidate</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Recruiter</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Date & Time</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Status</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Email</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Meet</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr><td colSpan={7} className="px-5 py-8 text-center text-gray-400">Loading…</td></tr>
            ) : interviews.length === 0 ? (
              <tr><td colSpan={7} className="px-5 py-8 text-center text-gray-400">No interviews found.</td></tr>
            ) : (
              interviews.map(iv => {
                const candidate = candidateMap[iv.candidate_id]
                const recruiter = recruiterMap[iv.recruiter_id]
                const slot = slotMap[iv.slot_id]
                return (
                  <tr key={iv.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-900">{candidate?.name ?? `#${iv.candidate_id}`}</p>
                      <p className="text-xs text-gray-400">{candidate?.email}</p>
                    </td>
                    <td className="px-5 py-3 text-gray-600">{recruiter?.name ?? `#${iv.recruiter_id}`}</td>
                    <td className="px-5 py-3 text-gray-600">
                      {slot
                        ? format(new Date(slot.start_time), 'MMM d, yyyy · h:mm a')
                        : '—'}
                    </td>
                    <td className="px-5 py-3"><StatusBadge status={iv.status} /></td>
                    <td className="px-5 py-3">
                      {iv.invitation_sent ? (
                        <span className="text-xs text-green-600 font-medium">Sent</span>
                      ) : (
                        <button
                          className="btn-secondary text-xs py-1 px-2"
                          onClick={() => sendMut.mutate(iv.id)}
                          disabled={sendMut.isPending}
                        >
                          <Send size={12} /> Send
                        </button>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      {iv.google_meet_link ? (
                        <a
                          href={iv.google_meet_link}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-xs text-primary-600 hover:underline"
                        >
                          <Video size={13} /> Join
                        </a>
                      ) : (
                        <span className="text-xs text-gray-400">Pending</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {iv.status !== 'cancelled' && iv.status !== 'completed' && (
                        <button
                          className="text-red-400 hover:text-red-600 transition-colors"
                          title="Cancel interview"
                          onClick={() => {
                            if (confirm('Cancel this interview?')) cancelMut.mutate(iv.id)
                          }}
                        >
                          <X size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
