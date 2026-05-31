import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Zap, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'
import { format, addHours } from 'date-fns'
import { candidatesApi, recruitersApi, slotsApi, schedulerApi } from '../services/api'
import type { Candidate, Recruiter, InterviewSlot } from '../types'
import StatusBadge from '../components/StatusBadge'

export default function Scheduler() {
  const qc = useQueryClient()
  const [recruiterId, setRecruiterId] = useState<number | null>(null)
  const [selectedCandidates, setSelectedCandidates] = useState<number[]>([])
  const [slotStart, setSlotStart] = useState('')
  const [slotDuration, setSlotDuration] = useState(60)

  const { data: recruiters = [] } = useQuery<Recruiter[]>({
    queryKey: ['recruiters'],
    queryFn: recruitersApi.list,
  })
  const { data: candidates = [] } = useQuery<Candidate[]>({
    queryKey: ['candidates'],
    queryFn: candidatesApi.list,
  })
  const { data: slots = [] } = useQuery<InterviewSlot[]>({
    queryKey: ['slots', recruiterId],
    queryFn: () => slotsApi.list(recruiterId ?? undefined),
    enabled: !!recruiterId,
  })

  const addSlotMut = useMutation({
    mutationFn: ({ start, end }: { start: string; end: string }) =>
      slotsApi.createBulk(recruiterId!, [{ start_time: start, end_time: end }]),
    onSuccess: () => {
      toast.success('Slot added')
      qc.invalidateQueries({ queryKey: ['slots'] })
      setSlotStart('')
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? 'Failed to add slot'),
  })

  const deleteSlotMut = useMutation({
    mutationFn: slotsApi.delete,
    onSuccess: () => {
      toast.success('Slot removed')
      qc.invalidateQueries({ queryKey: ['slots'] })
    },
  })

  const scheduleMut = useMutation({
    mutationFn: schedulerApi.autoSchedule,
    onSuccess: (data) => {
      toast.success(`Scheduled ${data.length} interview(s) and sent invitation emails!`)
      qc.invalidateQueries({ queryKey: ['candidates'] })
      qc.invalidateQueries({ queryKey: ['slots'] })
      qc.invalidateQueries({ queryKey: ['interviews'] })
      setSelectedCandidates([])
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? 'Scheduling failed'),
  })

  const toggleCandidate = (id: number) =>
    setSelectedCandidates(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )

  const handleAddSlot = () => {
    if (!slotStart || !recruiterId) return
    const start = new Date(slotStart)
    const end = addHours(start, slotDuration / 60)
    addSlotMut.mutate({ start: start.toISOString(), end: end.toISOString() })
  }

  const pendingCandidates = candidates.filter(c => c.status === 'pending')
  const availableSlots = slots.filter(s => s.is_available)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">AI Scheduler</h1>
        <p className="text-sm text-gray-500 mt-1">
          Add recruiter availability, select candidates, then auto-schedule with one click
        </p>
      </div>

      {/* Step 1 — Select Recruiter */}
      <div className="card p-5 space-y-3">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center font-bold">1</span>
          Select Recruiter
        </h2>
        <select
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-primary-500"
          value={recruiterId ?? ''}
          onChange={e => setRecruiterId(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">— Choose a recruiter —</option>
          {recruiters.map(r => (
            <option key={r.id} value={r.id}>{r.name} ({r.email})</option>
          ))}
        </select>
      </div>

      {/* Step 2 — Add Availability Slots */}
      <div className="card p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center font-bold">2</span>
          Recruiter Availability Slots
        </h2>

        <div className="flex items-end gap-3 flex-wrap">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Start Date & Time</label>
            <input
              type="datetime-local"
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={slotStart}
              onChange={e => setSlotStart(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Duration (minutes)</label>
            <select
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={slotDuration}
              onChange={e => setSlotDuration(Number(e.target.value))}
            >
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
              <option value={60}>60 min</option>
              <option value={90}>90 min</option>
            </select>
          </div>
          <button
            className="btn-primary"
            onClick={handleAddSlot}
            disabled={!recruiterId || !slotStart || addSlotMut.isPending}
          >
            <Plus size={15} /> Add Slot
          </button>
        </div>

        {slots.length > 0 && (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {slots.map(slot => (
              <div
                key={slot.id}
                className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-2"
              >
                <div className="flex items-center gap-2 text-sm">
                  <Calendar size={14} className="text-gray-400" />
                  <span className="font-medium text-gray-700">
                    {format(new Date(slot.start_time), 'EEE, MMM d yyyy · h:mm a')}
                  </span>
                  <span className="text-gray-400">→</span>
                  <span className="text-gray-500">{format(new Date(slot.end_time), 'h:mm a')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${slot.is_available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {slot.is_available ? 'available' : 'assigned'}
                  </span>
                  {slot.is_available && (
                    <button
                      className="text-red-400 hover:text-red-600"
                      onClick={() => deleteSlotMut.mutate(slot.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Step 3 — Select Candidates */}
      <div className="card p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center font-bold">3</span>
          Select Candidates to Schedule ({selectedCandidates.length} selected)
        </h2>

        {pendingCandidates.length === 0 ? (
          <p className="text-sm text-gray-400">No pending candidates. Go to Candidates to add some.</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer hover:text-gray-700">
              <input
                type="checkbox"
                checked={selectedCandidates.length === pendingCandidates.length}
                onChange={() =>
                  setSelectedCandidates(
                    selectedCandidates.length === pendingCandidates.length
                      ? []
                      : pendingCandidates.map(c => c.id)
                  )
                }
              />
              Select all pending candidates
            </label>
            {pendingCandidates.map(c => (
              <label
                key={c.id}
                className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedCandidates.includes(c.id)}
                  onChange={() => toggleCandidate(c.id)}
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{c.name}</p>
                  <p className="text-xs text-gray-400">{c.email}{c.position ? ` · ${c.position}` : ''}</p>
                </div>
                <StatusBadge status={c.status} />
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Step 4 — Auto Schedule */}
      <div className="card p-5">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
          <span className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center font-bold">4</span>
          Auto Schedule
        </h2>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-500">
            <span className="font-medium text-gray-700">{selectedCandidates.length}</span> candidate(s) ×{' '}
            <span className="font-medium text-gray-700">{availableSlots.length}</span> available slot(s)
            {selectedCandidates.length > availableSlots.length && availableSlots.length > 0 && (
              <span className="ml-2 text-yellow-600">
                ⚠ Only {availableSlots.length} will be scheduled (not enough slots)
              </span>
            )}
          </div>
          <button
            className="btn-primary ml-auto"
            disabled={!recruiterId || selectedCandidates.length === 0 || availableSlots.length === 0 || scheduleMut.isPending}
            onClick={() =>
              scheduleMut.mutate({ recruiter_id: recruiterId!, candidate_ids: selectedCandidates })
            }
          >
            <Zap size={16} />
            {scheduleMut.isPending ? 'Scheduling…' : 'Auto Schedule & Send Emails'}
          </button>
        </div>
      </div>
    </div>
  )
}
