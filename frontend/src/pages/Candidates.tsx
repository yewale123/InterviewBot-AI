import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Trash2, UserPlus, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import ExcelUpload from '../components/ExcelUpload'
import StatusBadge from '../components/StatusBadge'
import { candidatesApi } from '../services/api'
import type { Candidate } from '../types'

export default function Candidates() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', position: '' })

  const { data: candidates = [], isLoading } = useQuery<Candidate[]>({
    queryKey: ['candidates'],
    queryFn: candidatesApi.list,
  })

  const createMut = useMutation({
    mutationFn: candidatesApi.create,
    onSuccess: () => {
      toast.success('Candidate added')
      qc.invalidateQueries({ queryKey: ['candidates'] })
      setForm({ name: '', email: '', phone: '', position: '' })
      setShowForm(false)
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? 'Failed to add candidate'),
  })

  const deleteMut = useMutation({
    mutationFn: candidatesApi.delete,
    onSuccess: () => {
      toast.success('Candidate removed')
      qc.invalidateQueries({ queryKey: ['candidates'] })
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email) return
    createMut.mutate(form)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Candidates</h1>
          <p className="text-sm text-gray-500 mt-1">{candidates.length} total candidates</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(v => !v)}>
          <UserPlus size={16} /> Add Manually
        </button>
      </div>

      <ExcelUpload />

      {showForm && (
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Add Candidate</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
            <input
              className="col-span-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Full name *"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              required
            />
            <input
              className="col-span-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Email address *"
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
            <input
              className="col-span-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Phone (optional)"
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
            />
            <input
              className="col-span-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Position (optional)"
              value={form.position}
              onChange={e => setForm(f => ({ ...f, position: e.target.value }))}
            />
            <div className="col-span-2 flex gap-2 justify-end">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={createMut.isPending}>
                {createMut.isPending ? 'Adding…' : 'Add Candidate'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Name</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Email</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Position</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Status</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Added</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">Loading…</td></tr>
            ) : candidates.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-gray-400">No candidates yet. Upload an Excel file or add manually.</td></tr>
            ) : (
              candidates.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-900">{c.name}</td>
                  <td className="px-5 py-3 text-gray-500 flex items-center gap-1">
                    <Mail size={13} /> {c.email}
                  </td>
                  <td className="px-5 py-3 text-gray-500">{c.position ?? '—'}</td>
                  <td className="px-5 py-3"><StatusBadge status={c.status} /></td>
                  <td className="px-5 py-3 text-gray-400">{format(new Date(c.created_at), 'MMM d, yyyy')}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      className="text-red-400 hover:text-red-600 transition-colors"
                      onClick={() => {
                        if (confirm('Delete this candidate?')) deleteMut.mutate(c.id)
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
