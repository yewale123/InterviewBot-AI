export type CandidateStatus = 'pending' | 'scheduled' | 'confirmed' | 'completed' | 'cancelled'
export type InterviewStatus = 'scheduled' | 'confirmed' | 'cancelled' | 'completed' | 'no_show'

export interface Candidate {
  id: number
  name: string
  email: string
  phone?: string
  position?: string
  status: CandidateStatus
  created_at: string
}

export interface Recruiter {
  id: number
  name: string
  email: string
  google_calendar_id?: string
  created_at: string
}

export interface InterviewSlot {
  id: number
  recruiter_id: number
  start_time: string
  end_time: string
  is_available: boolean
  created_at: string
}

export interface Interview {
  id: number
  candidate_id: number
  recruiter_id: number
  slot_id: number
  google_meet_link?: string
  status: InterviewStatus
  invitation_sent: boolean
  reminder_sent: boolean
  created_at: string
}

export interface ScheduleRequest {
  recruiter_id: number
  candidate_ids: number[]
}
