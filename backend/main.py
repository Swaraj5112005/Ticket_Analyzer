from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import uuid
from datetime import datetime
import os
from pathlib import Path
from dotenv import load_dotenv
import resend
import asyncio
import logging
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from ai import classify_ticket, detect_sentiment, summarize_conversation, generate_reply
from database import tickets_collection
import sys

async def send_email_smtp(to_email, subject, html_content):
    """Send email using SMTP (Gmail) as fallback to reach any customer email"""
    try:
        # Gmail SMTP configuration (use app password for security)
        smtp_server = "smtp.gmail.com"
        smtp_port = 587
        sender_email = "swarajlakhe2005@gmail.com"
        
        # Note: You'll need to generate an app password for Gmail
        # Go to Google Account -> Security -> App Passwords
        app_password = os.getenv("GMAIL_APP_PASSWORD", "your_gmail_app_password_here")
        
        # Create message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = f"Support Team <{sender_email}>"
        msg['To'] = to_email
        
        # Attach HTML content
        html_part = MIMEText(html_content, 'html')
        msg.attach(html_part)
        
        # Send email
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(sender_email, app_password)
        server.send_message(msg)
        server.quit()
        
        logger.info(f"SMTP email sent successfully to {to_email}")
        return True, "Email sent successfully via SMTP"
        
    except Exception as e:
        logger.error(f"SMTP email sending failed: {e}")
        return False, str(e)

class StreamToLogger:
    def __init__(self, logger, log_level):
        self.logger = logger
        self.log_level = log_level
        self.linebuf = ''

    def write(self, buf):
        for line in buf.rstrip().splitlines():
            self.logger.log(self.log_level, line.rstrip())

    def flush(self):
        pass

    def isatty(self):
        return False

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("backend")
sys.stdout = StreamToLogger(logger, logging.INFO)
sys.stderr = StreamToLogger(logger, logging.ERROR)

RESEND_API_KEY = os.getenv("RESEND_API_KEY")
if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Customer Support API!"}

class TicketCreate(BaseModel):
    name: str
    email: str
    messages: List[str]

class ReplyGenerate(BaseModel):
    ticket_id: str
    tone: str = "friendly"

class SendEmailRequest(BaseModel):
    reply_body: str
    customer_email: str

@app.post("/create-ticket")
async def create_ticket(ticket: TicketCreate):
    logger.info("=== STARTING TICKET CREATION ===")
    logger.info("Received request to create ticket: %s", ticket.dict())
    ticket_id = str(uuid.uuid4())
    messages = ticket.messages
    category, priority = classify_ticket(messages)
    sentiment = detect_sentiment(messages)
    summary = summarize_conversation(messages)
    reply = generate_reply(messages)
    if sentiment == "angry":
        priority = "high"
    created_at = datetime.utcnow()
    ticket_data = {
        "ticket_id": ticket_id,
        "name": ticket.name,
        "email": ticket.email,
        "messages": messages,
        "category": category,
        "priority": priority,
        "sentiment": sentiment,
        "summary": summary,
        "reply": reply,
        "created_at": created_at,
        "status": "Open"
    }
    await tickets_collection.insert_one(ticket_data)
    
    # Send notification email to company with customer details and summary
    logger.info(f"Starting company notification email for ticket {ticket_id}")
    try:
        company_email = "swarajlakhe2005@gmail.com"  # Your company email
        
        # Prepare email content for company
        html_content = f"""<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>New Support Ticket Created</h2>
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #007bff;">
                <h3>Customer Information</h3>
                <p><strong>Name:</strong> {ticket.name}</p>
                <p><strong>Email:</strong> {ticket.email}</p>
                <p><strong>Ticket ID:</strong> {ticket_id}</p>
                <p><strong>Created:</strong> {created_at.strftime('%Y-%m-%d %H:%M:%S')}</p>
            </div>
            
            <div style="background-color: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
                <h3>System Analysis</h3>
                <p><strong>Category:</strong> {category}</p>
                <p><strong>Priority:</strong> {priority.upper()}</p>
                <p><strong>Sentiment:</strong> {sentiment}</p>
                <p><strong>Summary:</strong> {summary}</p>
            </div>
            
            <div style="background-color: #d4edda; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745;">
                <h3>Customer Message(s)</h3>
                {"".join([f"<p><em>Message {i+1}:</em> {msg}</p>" for i, msg in enumerate(messages)])}
            </div>
            
            <div style="background-color: #e1f5fe; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #03a9f4;">
                <h3>Suggested Reply</h3>
                <p>{reply}</p>
            </div>
            
            <p style="margin-top: 30px;">
                <strong>Next Steps:</strong> Review this ticket and respond to the customer using the dashboard.
            </p>
            <p style="margin-top: 10px;">
                <a href="http://localhost:5174" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                    Open Dashboard
                </a>
            </p>
        </div>"""
        
        # Send email to company
        mock_send = not RESEND_API_KEY
        if mock_send:
            logger.info(f"[MOCK EMAIL] Would send company notification to {company_email} for ticket {ticket_id}")
            logger.info(f"Summary: {summary[:100]}...")
        else:
            logger.info(f"Attempting to send company notification email to {company_email}")
            try:
                response = await asyncio.to_thread(
                    resend.Emails.send,
                    {
                        "from": "onboarding@resend.dev",
                        "to": company_email,
                        "subject": f"New Support Ticket - {category} - {ticket.name}",
                        "html": html_content,
                    },
                )
                logger.info(f"Company notification email sent successfully for ticket {ticket_id}")
            except Exception as email_error:
                logger.warning(f"Company email sending failed: {email_error}")
                logger.info(f"[MOCK EMAIL] Would send company notification to {company_email} for ticket {ticket_id}")

        # Send automatic confirmation email to customer
        logger.info(f"Starting automatic customer email for ticket {ticket_id}")
        try:
            # Prepare automatic confirmation email for customer
            customer_html_content = f"""<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Support Ticket Confirmation</h2>
                <p>Dear {ticket.name},</p>
                <p>Thank you for contacting our support team. We have successfully received your support ticket and our team is reviewing your request.</p>
                <p><strong>Ticket Details:</strong></p>
                <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #007bff;">
                    <p><strong>Ticket ID:</strong> {ticket_id}</p>
                    <p><strong>Submitted:</strong> {created_at.strftime('%Y-%m-%d %H:%M:%S')}</p>
                    <p><strong>Category:</strong> {category}</p>
                    <p><strong>Priority:</strong> {priority.upper()}</p>
                </div>
                <p><strong>What happens next?</strong></p>
                <ul>
                    <li>Our support team will review your ticket within 24 hours</li>
                    <li>We'll analyze your issue and prepare a personalized response</li>
                    <li>You'll receive a follow-up email with our solution or additional questions</li>
                </ul>
                <p><strong>Need immediate assistance?</strong></p>
                <p>If your issue is urgent, please reply to this email or contact our support hotline for immediate attention.</p>
                <p style="margin-top: 30px;">
                    <strong>Best regards,<br>
                    Support Team</strong>
                </p>
                <hr style="margin: 30px 0; border: none; border-top: 1px solid #e0e0e0;">
                <p style="font-size: 12px; color: #666;">
                    This is an automated message. Please do not reply to this email directly. 
                    For support, please reference your Ticket ID: {ticket_id}
                </p>
            </div>"""
            
            # Send email to customer using SMTP
            customer_success, customer_message = await send_email_smtp(
                ticket.email,
                f"Support Ticket Confirmation - {ticket_id}",
                customer_html_content
            )
            
            if customer_success:
                logger.info(f"Automatic customer email sent successfully to {ticket.email}")
            else:
                logger.warning(f"SMTP failed for customer email, falling back to Resend: {customer_message}")
                # Fallback to Resend for customer email
                try:
                    customer_response = await asyncio.to_thread(
                        resend.Emails.send,
                        {
                            "from": "onboarding@resend.dev",
                            "to": "swarajlakhe2005@gmail.com",  # Fallback to company email
                            "subject": f"CUSTOMER EMAIL FALLBACK: {ticket.name} - {ticket_id}",
                            "html": f"""<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                                <h2>Customer Email Failed - Fallback Notification</h2>
                                <p><strong>Original Customer:</strong> {ticket.email}</p>
                                <p><strong>Ticket ID:</strong> {ticket_id}</p>
                                <p><strong>Original Message:</strong> The automatic customer confirmation email failed to send.</p>
                                <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
                                    <p>Please manually send the confirmation to the customer or check SMTP configuration.</p>
                                </div>
                            </div>""",
                        },
                    )
                    logger.info(f"Customer email fallback notification sent to company")
                except Exception as fallback_error:
                    logger.error(f"Customer email fallback also failed: {fallback_error}")
                    
        except Exception as customer_email_error:
            logger.error(f"Failed to send automatic customer email: {customer_email_error}")
            logger.info(f"[MOCK EMAIL] Would send automatic confirmation to {ticket.email} for ticket {ticket_id}")

        # Update ticket status to 'Open' (not Replied, since reply hasn't been sent to customer yet)
        await tickets_collection.update_one(
            {"ticket_id": ticket_id},
            {"$set": {"status": "Open"}}
        )
        logger.info(f"Updated ticket {ticket_id} status to 'Open'")
    except Exception as e:
        logger.error(f"Failed to send email for ticket {ticket_id}: {str(e)}")
        import traceback
        logger.error(f"Full traceback: {traceback.format_exc()}")
    
    return {"ticket_id": ticket_id}

@app.get("/tickets")
async def get_tickets():
    tickets = await tickets_collection.find({}, {"_id": 0}).to_list(length=None)
    return tickets

@app.get("/ticket/{ticket_id}")
async def get_ticket(ticket_id: str):
    ticket = await tickets_collection.find_one({"ticket_id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket

@app.post("/generate-reply")
async def generate_new_reply(reply_req: ReplyGenerate):
    ticket = await tickets_collection.find_one({"ticket_id": reply_req.ticket_id})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    messages = ticket["messages"]
    new_reply = generate_reply(messages, reply_req.tone)
    await tickets_collection.update_one({"ticket_id": reply_req.ticket_id}, {"$set": {"reply": new_reply}})
    return {"reply": new_reply}

@app.delete("/tickets/{ticket_id}")
async def delete_ticket(ticket_id: str):
    """Delete a ticket permanently"""
    ticket = await tickets_collection.find_one({"ticket_id": ticket_id})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    # Delete the ticket
    result = await tickets_collection.delete_one({"ticket_id": ticket_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=500, detail="Failed to delete ticket")
    
    logger.info(f"Ticket {ticket_id} deleted successfully")
    
    return {
        "message": "Ticket deleted successfully",
        "ticket_id": ticket_id
    }

@app.post("/tickets/{ticket_id}/resolve")
async def resolve_ticket(ticket_id: str):
    """Mark a ticket as resolved"""
    ticket = await tickets_collection.find_one({"ticket_id": ticket_id})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    # Update ticket status to 'Resolved'
    await tickets_collection.update_one(
        {"ticket_id": ticket_id},
        {"$set": {"status": "Resolved"}}
    )
    
    logger.info(f"Ticket {ticket_id} marked as resolved")
    
    return {
        "message": "Ticket marked as resolved successfully",
        "ticket_id": ticket_id,
        "status": "Resolved"
    }

@app.post("/tickets/{ticket_id}/send-email")
async def send_email(ticket_id: str, request: SendEmailRequest):
    ticket = await tickets_collection.find_one({"ticket_id": ticket_id})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    if not request.customer_email.strip():
        raise HTTPException(status_code=400, detail="customer_email is required")

    # Include the generated reply in the email body
    reply_body = ticket.get("reply", "")
    if not reply_body:
        raise HTTPException(status_code=400, detail="No generated reply found for this ticket")

    mock_send = not RESEND_API_KEY
    if mock_send:
        logger.warning(f"RESEND_API_KEY missing; simulating email send to {request.customer_email}")
        await tickets_collection.update_one(
            {"ticket_id": ticket_id},
            {"$set": {"status": "Replied"}}
        )
        return {
            "message": "Email send simulated because RESEND_API_KEY is not configured.",
            "email_id": None,
        }

    try:
        # Try to send email directly to customer using SMTP
        html_content = f"""<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Response to Your Support Ticket</h2>
            <p>Dear Customer,</p>
            <p>{reply_body}</p>
            <p><strong>Ticket ID:</strong> {ticket_id}</p>
            <p>If you have any further questions, please don't hesitate to contact us.</p>
            <p>Best regards,<br>Support Team</p>
        </div>"""
        
        # Send email using SMTP to actual customer
        success, message = await send_email_smtp(
            request.customer_email,
            f"Re: Support Ticket {ticket_id}",
            html_content
        )
        
        if success:
            logger.info(f"Email sent successfully to customer: {request.customer_email}")
        else:
            logger.warning(f"SMTP failed, falling back to Resend: {message}")
            # Fallback to Resend (sends to verified address)
            response = await asyncio.to_thread(
                resend.Emails.send,
                {
                    "from": "onboarding@resend.dev",
                    "to": "swarajlakhe2005@gmail.com",
                    "subject": f"FALLBACK: Support Reply for {request.customer_email}",
                    "html": f"""<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2>FALLBACK: Customer Support Reply</h2>
                        <p><strong>SMTP Failed:</strong> Could not send to customer directly.</p>
                        <p><strong>Intended Recipient:</strong> {request.customer_email}</p>
                        <p><strong>Reply that would be sent:</strong></p>
                        <p>{reply_body}</p>
                    </div>""",
                },
            )

        # Update ticket status to 'Replied'
        await tickets_collection.update_one(
            {"ticket_id": ticket_id},
            {"$set": {"status": "Replied"}}
        )

        email_id = None
        if not success:
            # Fallback to Resend (sends to verified address)
            response = await asyncio.to_thread(
                resend.Emails.send,
                {
                    "from": "onboarding@resend.dev",
                    "to": "swarajlakhe2005@gmail.com",
                    "subject": f"FALLBACK: Support Reply for {request.customer_email}",
                    "html": f"""<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2>FALLBACK: Customer Support Reply</h2>
                        <p><strong>SMTP Failed:</strong> Could not send to customer directly.</p>
                        <p><strong>Intended Recipient:</strong> {request.customer_email}</p>
                        <p><strong>Reply that would be sent:</strong></p>
                        <p>{reply_body}</p>
                    </div>""",
                },
            )
            email_id = None
            if isinstance(response, dict):
                email_id = response.get('id')
            else:
                email_id = getattr(response, 'id', None)

        if success:
            return {
                "message": f"Email sent successfully to customer: {request.customer_email}",
                "email_id": "smtp_sent",
            }
        else:
            return {
                "message": f"Email sent to fallback address due to SMTP issues. Intended recipient: {request.customer_email}",
                "email_id": email_id,
            }
    except Exception as e:
        error_msg = str(e)
        if "domain is not verified" in error_msg.lower() or "not verified" in error_msg.lower():
            logger.warning(f"Email send failed due to unverified domain: {error_msg}")
            await tickets_collection.update_one(
                {"ticket_id": ticket_id},
                {"$set": {"status": "Replied"}}
            )
            return {
                "message": "Email was not sent because the sender domain is not verified. Email send simulated.",
                "email_id": None,
                "error": error_msg,
            }
        raise HTTPException(status_code=500, detail=f"Failed to send email: {error_msg}")

if __name__ == "__main__":
    import uvicorn

    # Update the app import path to use the correct module structure
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8001, reload=True)