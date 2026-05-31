import axios from 'axios'
import type { Candidate, Recruiter, InterviewSlot, Interview, ScheduleRequest } from '../types'

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

export const candidatesApi = {
  list: () => api.get<Candidate[]>('/candidates').then(r => r.data),
  create: (data: Pick<Candidate, 'name' | 'email' | 'phone' | 'position'>) =>
    api.post<Candidate>('/candidates', data).then(r => r.data),
  update: (id: number, data: Partial<Candidate>) =>
    api.patch<Candidate>(`/candidates/${id}`, data).then(r => r.data),
  delete: (id: number) => api.delete(`/candidates/${id}`),
  upload: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post<Candidate[]>('/candidates/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data)
  },
}

export const recruitersApi = {
  list: () => api.get<Recruiter[]>('/recruiters').then(r => r.data),
  create: (data: Pick<Recruiter, 'name' | 'email'>) =>
    api.post<Recruiter>('/recruiters', data).then(r => r.data),
  delete: (id: number) => api.delete(`/recruiters/${id}`),
}

export const slotsApi = {
  list: (recruiterId?: number, availableOnly?: boolean) =>
    api.get<InterviewSlot[]>('/slots', {
      params: {
        ...(recruiterId ? { recruiter_id: recruiterId } : {}),
        ...(availableOnly ? { available_only: true } : {}),
      },
    }).then(r => r.data),
  createBulk: (recruiterId: number, slots: Array<{ start_time: string; end_time: string }>) =>
    api.post<InterviewSlot[]>('/slots/bulk', { recruiter_id: recruiterId, slots }).then(r => r.data),
  delete: (id: number) => api.delete(`/slots/${id}`),
}

export const interviewsApi = {
  list: (status?: string) =>
    api.get<Interview[]>('/interviews', { params: status ? { status } : {} }).then(r => r.data),
  sendInvitation: (id: number) =>
    api.post<Interview>(`/interviews/${id}/send-invitation`).then(r => r.data),
  confirm: (token: string) =>
    api.post<Interview>('/interviews/confirm', { token }).then(r => r.data),
  cancel: (id: number) =>
    api.patch<Interview>(`/interviews/${id}/cancel`).then(r => r.data),
}

export const schedulerApi = {
  autoSchedule: (data: ScheduleRequest) =>
    api.post<Interview[]>('/scheduler/auto-schedule', data).then(r => r.data),
}
