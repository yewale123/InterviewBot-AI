from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from ..config import get_settings

settings = get_settings()


def _get_service(recruiter):
    if not recruiter.google_access_token:
        return None

    creds = Credentials(
        token=recruiter.google_access_token,
        refresh_token=recruiter.google_refresh_token,
        client_id=settings.google_client_id,
        client_secret=settings.google_client_secret,
        token_uri="https://oauth2.googleapis.com/token",
    )

    if creds.expired and creds.refresh_token:
        creds.refresh(Request())

    return build("calendar", "v3", credentials=creds)


async def create_calendar_event(interview_id: int):
    from ..database import SessionLocal
    from ..models.interview import Interview

    db = SessionLocal()
    try:
        interview = db.query(Interview).filter(Interview.id == interview_id).first()
        if not interview:
            return

        service = _get_service(interview.recruiter)
        if not service:
            return

        event = {
            "summary": f"Interview: {interview.candidate.name} — {interview.candidate.position or 'Open Role'}",
            "description": (
                f"Candidate: {interview.candidate.name}\n"
                f"Email: {interview.candidate.email}\n"
                f"Position: {interview.candidate.position or 'N/A'}"
            ),
            "start": {
                "dateTime": interview.slot.start_time.isoformat(),
                "timeZone": "Asia/Kolkata",
            },
            "end": {
                "dateTime": interview.slot.end_time.isoformat(),
                "timeZone": "Asia/Kolkata",
            },
            "attendees": [
                {"email": interview.candidate.email},
                {"email": interview.recruiter.email},
            ],
            "conferenceData": {
                "createRequest": {
                    "requestId": f"interviewbot-{interview.id}",
                    "conferenceSolutionKey": {"type": "hangoutsMeet"},
                }
            },
            "reminders": {
                "useDefault": False,
                "overrides": [
                    {"method": "email", "minutes": 1440},
                    {"method": "popup", "minutes": 30},
                ],
            },
        }

        created = service.events().insert(
            calendarId="primary",
            body=event,
            conferenceDataVersion=1,
            sendUpdates="all",
        ).execute()

        interview.google_meet_link = created.get("hangoutLink", "")
        interview.google_calendar_event_id = created.get("id", "")
        db.commit()
    finally:
        db.close()
