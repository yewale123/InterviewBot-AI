import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Trash2, UserPlus, CalendarCheck, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import { recruitersApi } from '../services/api'
import type { Recruiter } from '../types'

export default function Settings() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ name: '', email: '' })

  const { data: recruiters = [] } = useQuery<Recruiter[]>({
    queryKey: ['recruiters'],
    queryFn: recruitersApi.list,
  })

  const createMut = useMutation({
    mutationFn: recruitersApi.create,
    onSuccess: () => {
      toast.success('Recruiter added')
      qc.invalidateQueries({ queryKey: ['recruiters'] })
      setForm({ name: '', email: '' })
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? 'Failed to add recruiter'),
  })

  const deleteMut = useMutation({
    mutationFn: recruitersApi.delete,
    onSuccess: () => {
      toast.success('Recruiter removed')
      qc.invalidateQueries({ queryKey: ['recruiters'] })
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email) return
    createMut.mutate(form)
  }

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage recruiters and Google Calendar integration</p>
      </div>

      {/* Add Recruiter */}
      <div className="card p-5 space-y-4">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <UserPlus size={17} /> Add Recruiter
        </h2>
        <form onSubmit={handleSubmit} className="flex items-end gap-3 flex-wrap">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Name</label>
            <input
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-48 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Jane Smith"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Email</label>
            <input
              type="email"
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="jane@company.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={createMut.isPending}>
            {createMut.isPending ? 'Adding…' : 'Add Recruiter'}
          </button>
        </form>
      </div>

      {/* Recruiter List */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recruiters ({recruiters.length})</h2>
        </div>
        {recruiters.length === 0 ? (
          <div className="px-5 py-8 text-center text-gray-400 text-sm">No recruiters added yet.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recruiters.map(r => (
              <div key={r.id} className="px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{r.name}</p>
                  <p className="text-sm text-gray-500">{r.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  {r.google_calendar_id ? (
                    <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                      <CalendarCheck size={13} /> Google Calendar Connected
                    </span>
                  ) : (
                    <a
                      href={`/api/v1/auth/google/${r.id}`}
                      className="flex items-center gap-1 text-xs text-primary-600 hover:underline"
                    >
                      <ExternalLink size={13} /> Connect Google Calendar
                    </a>
                  )}
                  <button
                    className="text-red-400 hover:text-red-600 transition-colors"
                    onClick={() => {
                      if (confirm('Remove this recruiter?')) deleteMut.mutate(r.id)
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="card p-5 bg-blue-50 border-blue-200 space-y-2">
        <h3 className="font-semibold text-blue-900">Google Calendar Setup</h3>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Create a project in <strong>Google Cloud Console</strong> and enable Calendar API</li>
          <li>Create OAuth 2.0 credentials with redirect URI: <code className="bg-blue-100 px-1 rounded">http://localhost:8000/api/v1/auth/callback</code></li>
          <li>Add credentials to <code className="bg-blue-100 px-1 rounded">.env</code> (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET)</li>
          <li>Click "Connect Google Calendar" above for each recruiter</li>
        </ol>
      </div>
    </div>
  )
}
