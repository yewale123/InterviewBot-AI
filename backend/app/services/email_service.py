import aiosmtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from jinja2 import Environment, BaseLoader
from ..config import get_settings


_INVITATION = """
<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
  <div style="background:#4F46E5;padding:24px;text-align:center;">
    <h1 style="color:white;margin:0;font-size:22px;">Interview Invitation</h1>
  </div>
  <div style="padding:32px;background:#f9fafb;">
    <p>Dear <strong>{{ candidate_name }}</strong>,</p>
    <p>We are pleased to invite you for an interview for the <strong>{{ position }}</strong> position.</p>
    <div style="background:white;border-left:4px solid #4F46E5;padding:16px;margin:20px 0;border-radius:4px;">
      <p style="margin:4px 0;"><strong>Date &amp; Time:</strong> {{ interview_time }}</p>
      <p style="margin:4px 0;"><strong>Interviewer:</strong> {{ recruiter_name }}</p>
      {% if meet_link %}<p style="margin:4px 0;"><strong>Google Meet:</strong> <a href="{{ meet_link }}">{{ meet_link }}</a></p>{% endif %}
    </div>
    <p>Please confirm your attendance:</p>
    <div style="text-align:center;margin:28px 0;">
      <a href="{{ confirm_url }}" style="background:#4F46E5;color:white;padding:12px 28px;text-decoration:none;border-radius:6px;font-weight:bold;">
        Confirm Interview
      </a>
    </div>
    <p style="color:#6b7280;font-size:12px;">If you cannot attend, please reply to this email.</p>
  </div>
</body></html>
"""

_CONFIRMATION = """
<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
  <div style="background:#10B981;padding:24px;text-align:center;">
    <h1 style="color:white;margin:0;font-size:22px;">Interview Confirmed!</h1>
  </div>
  <div style="padding:32px;background:#f9fafb;">
    <p>Dear <strong>{{ candidate_name }}</strong>,</p>
    <p>Your interview is confirmed. See you soon!</p>
    <div style="background:white;border-left:4px solid #10B981;padding:16px;margin:20px 0;border-radius:4px;">
      <p style="margin:4px 0;"><strong>Date &amp; Time:</strong> {{ interview_time }}</p>
      <p style="margin:4px 0;"><strong>Interviewer:</strong> {{ recruiter_name }}</p>
      {% if meet_link %}<p style="margin:4px 0;"><strong>Google Meet:</strong> <a href="{{ meet_link }}">{{ meet_link }}</a></p>{% endif %}
    </div>
    <p>We look forward to meeting you!</p>
  </div>
</body></html>
"""

_REMINDER = """
<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
  <div style="background:#F59E0B;padding:24px;text-align:center;">
    <h1 style="color:white;margin:0;font-size:22px;">Interview Tomorrow — Reminder</h1>
  </div>
  <div style="padding:32px;background:#f9fafb;">
    <p>Dear <strong>{{ candidate_name }}</strong>,</p>
    <p>Just a reminder that your interview is scheduled for <strong>tomorrow</strong>.</p>
    <div style="background:white;border-left:4px solid #F59E0B;padding:16px;margin:20px 0;border-radius:4px;">
      <p style="margin:4px 0;"><strong>Date &amp; Time:</strong> {{ interview_time }}</p>
      {% if meet_link %}<p style="margin:4px 0;"><strong>Google Meet:</strong> <a href="{{ meet_link }}">{{ meet_link }}</a></p>{% endif %}
    </div>
    <p>Be prepared and on time. Good luck!</p>
  </div>
</body></html>
"""

_jinja_env = Environment(loader=BaseLoader())


def _render(template: str, **ctx) -> str:
    return _jinja_env.from_string(template).render(**ctx)


async def _send(to: str, subject: str, html: str):
    s = get_settings()
    msg = MIMEMultipart("alternative")
    msg["From"] = s.email_from
    msg["To"] = to
    msg["Subject"] = subject
    msg.attach(MIMEText(html, "html"))

    await aiosmtplib.send(
        msg,
        hostname=s.smtp_host,
        port=s.smtp_port,
        start_tls=True,
        username=s.smtp_user,
        password=s.smtp_password,
    )


async def send_interview_invitation(interview, db):
    candidate = interview.candidate
    recruiter = interview.recruiter
    slot = interview.slot

    html = _render(
        _INVITATION,
        candidate_name=candidate.name,
        position=candidate.position or "the open position",
        interview_time=slot.start_time.strftime("%B %d, %Y at %I:%M %p"),
        recruiter_name=recruiter.name,
        meet_link=interview.google_meet_link,
        confirm_url=f"{get_settings().frontend_url}/confirm?token={interview.confirmation_token}",
    )
    await _send(candidate.email, "Interview Invitation — Please Confirm", html)
    interview.invitation_sent = True
    db.commit()


async def send_confirmation_email(interview, db):
    candidate = interview.candidate
    html = _render(
        _CONFIRMATION,
        candidate_name=candidate.name,
        interview_time=interview.slot.start_time.strftime("%B %d, %Y at %I:%M %p"),
        recruiter_name=interview.recruiter.name,
        meet_link=interview.google_meet_link,
    )
    await _send(candidate.email, "Interview Confirmed", html)


async def send_reminder_email(interview, db):
    candidate = interview.candidate
    html = _render(
        _REMINDER,
        candidate_name=candidate.name,
        interview_time=interview.slot.start_time.strftime("%B %d, %Y at %I:%M %p"),
        meet_link=interview.google_meet_link,
    )
    await _send(candidate.email, "Interview Reminder — Tomorrow", html)
    interview.reminder_sent = True
    db.commit()
