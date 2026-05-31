from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from google_auth_oauthlib.flow import Flow
from ..database import get_db
from ..models.recruiter import Recruiter
from ..config import get_settings

router = APIRouter(prefix="/auth", tags=["auth"])

SCOPES = [
    "https://www.googleapis.com/auth/calendar",
    "https://www.googleapis.com/auth/calendar.events",
]


def _build_flow() -> Flow:
    return Flow.from_client_config(
        {
            "web": {
                "client_id": get_settings().google_client_id,
                "client_secret": get_settings().google_client_secret,
                "redirect_uris": [get_settings().google_redirect_uri],
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
            }
        },
        scopes=SCOPES,
        redirect_uri=get_settings().google_redirect_uri,
    )


@router.get("/google/{recruiter_id}")
def google_auth(recruiter_id: int, db: Session = Depends(get_db)):
    recruiter = db.query(Recruiter).filter(Recruiter.id == recruiter_id).first()
    if not recruiter:
        raise HTTPException(404, "Recruiter not found")

    flow = _build_flow()
    auth_url, _ = flow.authorization_url(
        access_type="offline",
        include_granted_scopes="true",
        state=str(recruiter_id),
        prompt="consent",
    )
    return RedirectResponse(auth_url)


@router.get("/callback")
def google_callback(code: str, state: str, db: Session = Depends(get_db)):
    recruiter_id = int(state)
    recruiter = db.query(Recruiter).filter(Recruiter.id == recruiter_id).first()
    if not recruiter:
        raise HTTPException(404, "Recruiter not found")

    flow = _build_flow()
    flow.fetch_token(code=code)
    creds = flow.credentials

    recruiter.google_access_token = creds.token
    recruiter.google_refresh_token = creds.refresh_token
    recruiter.google_calendar_id = "primary"
    db.commit()

    return RedirectResponse(f"{get_settings().frontend_url}/settings?connected=true")
