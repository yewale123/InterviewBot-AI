import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle, XCircle, Loader2, Video } from 'lucide-react'
import { interviewsApi } from '../services/api'
import type { Interview } from '../types'

export default function ConfirmInterview() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading')
  const [interview, setInterview] = useState<Interview | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!token) {
      setState('error')
      setErrorMsg('Missing confirmation token.')
      return
    }
    interviewsApi.confirm(token)
      .then(iv => { setInterview(iv); setState('success') })
      .catch(err => {
        setErrorMsg(err?.response?.data?.detail ?? 'Invalid or expired link.')
        setState('error')
      })
  }, [token])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center space-y-4">
        {state === 'loading' && (
          <>
            <Loader2 size={48} className="animate-spin text-primary-600 mx-auto" />
            <p className="text-gray-600">Confirming your interview…</p>
          </>
        )}

        {state === 'success' && (
          <>
            <CheckCircle size={52} className="text-green-500 mx-auto" />
            <h1 className="text-2xl font-bold text-gray-900">Interview Confirmed!</h1>
            <p className="text-gray-500 text-sm">
              Your interview has been confirmed. A confirmation email has been sent to you.
            </p>
            {interview?.google_meet_link && (
              <a
                href={interview.google_meet_link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Video size={16} /> Join Google Meet
              </a>
            )}
          </>
        )}

        {state === 'error' && (
          <>
            <XCircle size={52} className="text-red-500 mx-auto" />
            <h1 className="text-2xl font-bold text-gray-900">Confirmation Failed</h1>
            <p className="text-red-500 text-sm">{errorMsg}</p>
            <p className="text-gray-400 text-xs">Please contact your recruiter for assistance.</p>
          </>
        )}

        <div className="pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-400">Powered by InterviewBot AI</p>
        </div>
      </div>
    </div>
  )
}
