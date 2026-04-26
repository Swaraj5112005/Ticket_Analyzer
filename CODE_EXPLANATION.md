# Complete Code Explanation - AI Customer Support System

## 📚 Table of Contents
1. [Backend Files](#backend-files)
   - [main.py](#mainpy)
   - [ai.py](#aipy)
   - [database.py](#databasepy)
2. [Frontend Files](#frontend-files)
   - [App.jsx](#appjsx)
   - [Dashboard.tsx](#dashboardtsx)
   - [CreateTicket.tsx](#createtickettsx)
   - [TicketDetail.jsx](#ticketdetailjsx)
3. [Libraries & Dependencies](#libraries--dependencies)

---

# 📂 Backend Files

## main.py

### 📚 Imports & Libraries
```python
from fastapi import FastAPI, HTTPException
```
- **FastAPI**: Modern Python web framework for building APIs
- **HTTPException**: FastAPI exception handling for HTTP errors

```python
from fastapi.middleware.cors import CORSMiddleware
```
- **CORSMiddleware**: Handles Cross-Origin Resource Sharing (allows frontend to call backend)

```python
from pydantic import BaseModel
```
- **BaseModel**: Data validation and serialization library

```python
from typing import List
```
- **List**: Type hint for list data structures

```python
import uuid
```
- **uuid**: Generates unique identifiers for tickets

```python
from datetime import datetime
```
- **datetime**: Handles date and time operations

```python
import os
```
- **os**: Operating system interface for environment variables

```python
from pathlib import Path
```
- **Path**: Object-oriented filesystem paths

```python
from dotenv import load_dotenv
```
- **load_dotenv**: Loads environment variables from .env file

```python
import resend
```
- **resend**: Email delivery service API

```python
import asyncio
```
- **asyncio**: Asynchronous programming support

```python
import logging
```
- **logging**: Professional logging instead of print statements

```python
import smtplib
```
- **smtplib**: SMTP protocol for email sending

```python
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
```
- **MIMEText/MIMEMultipart**: Email message formatting libraries

```python
from ai import classify_ticket, detect_sentiment, summarize_conversation, generate_reply
```
- **AI functions**: Custom AI analysis functions from ai.py

```python
from database import tickets_collection
```
- **tickets_collection**: MongoDB database connection

```python
import sys
```
- **sys**: System-specific parameters and functions

### 📧 Email Function
```python
async def send_email_smtp(to_email, subject, html_content):
```
- **async def**: Asynchronous function definition
- **to_email**: Recipient email address
- **subject**: Email subject line
- **html_content**: HTML email body

```python
    try:
        # Gmail SMTP configuration (use app password for security)
        smtp_server = "smtp.gmail.com"
        smtp_port = 587
        sender_email = "swarajlakhe2005@gmail.com"
```
- **try**: Error handling block
- **smtp_server**: Gmail SMTP server address
- **smtp_port**: SMTP port (587 for TLS)
- **sender_email**: Your Gmail address

### 🎫 Data Models
```python
class TicketCreate(BaseModel):
    name: str
    email: str
    messages: List[str]
```
- **TicketCreate**: Pydantic model for ticket creation
- **name**: Customer name (string)
- **email**: Customer email (string)
- **messages**: List of customer messages

```python
class SendEmailRequest(BaseModel):
    reply_body: str
    customer_email: str
```
- **SendEmailRequest**: Model for sending replies
- **reply_body**: AI-generated response content
- **customer_email**: Recipient for the reply

### 🚀 API Endpoints
```python
@app.post("/create-ticket")
async def create_ticket(ticket: TicketCreate):
```
- **@app.post**: FastAPI decorator for POST endpoint
- **create_ticket**: Creates new support ticket
- **ticket: TicketCreate**: Request body validation

```python
    logger.info("=== STARTING TICKET CREATION ===")
    logger.info("Received request to create ticket: %s", ticket.dict())
```
- **logger.info**: Professional logging instead of print
- **ticket.dict()**: Convert Pydantic model to dictionary

```python
    ticket_id = str(uuid.uuid4())
```
- **uuid.uuid4()**: Generate unique ticket ID
- **str()**: Convert UUID to string

```python
    messages = ticket.messages
    category, priority = classify_ticket(messages)
    sentiment = detect_sentiment(messages)
    summary = summarize_conversation(messages)
    reply = generate_reply(messages)
```
- **messages**: Extract messages from ticket
- **classify_ticket()**: AI categorizes ticket type
- **detect_sentiment()**: AI detects customer emotion
- **summarize_conversation()**: AI creates summary
- **generate_reply()**: AI generates response

```python
    if sentiment == "angry":
        priority = "high"
```
- **Priority escalation**: Angry customers get high priority

```python
    created_at = datetime.utcnow()
```
- **datetime.utcnow()**: Current UTC timestamp

```python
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
```
- **ticket_data**: Complete ticket document for MongoDB

```python
    await tickets_collection.insert_one(ticket_data)
```
- **await**: Asynchronous database operation
- **insert_one()**: Insert single document into MongoDB

---

## ai.py

### 📚 Imports & Setup
```python
import os
import httpx
import json
import logging
```
- **os**: Environment variable access
- **httpx**: HTTP client for API calls
- **json**: JSON data handling
- **logging**: Professional logging

```python
logger = logging.getLogger(__name__)
```
- **logger**: Create logger instance for this module

### 🤖 Gemini API Function
```python
def call_gemini_api(prompt, api_key):
```
- **call_gemini_api**: Calls Google Gemini AI API
- **prompt**: Text prompt for AI
- **api_key**: Gemini API authentication key

```python
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent"
```
- **url**: Gemini API endpoint for content generation

```python
    headers = {"Content-Type": "application/json"}
    payload = {
        "contents": [{"parts": [{"text": prompt}]}]
    }
```
- **headers**: HTTP request headers
- **payload**: Request body with prompt content

```python
    async with httpx.AsyncClient() as client:
        response = await client.post(url, json=payload, headers=headers, timeout=30)
```
- **httpx.AsyncClient()**: Async HTTP client
- **client.post()**: Make POST request
- **timeout=30**: 30-second timeout

```python
        if response.status_code == 200:
            data = response.json()
            candidates = data.get("candidates", [])
            if candidates:
                candidate = candidates[0]
                if "content" in candidate and "parts" in candidate["content"]:
                    return candidate["content"]["parts"][0]["text"]
```
- **response.status_code == 200**: Check for successful response
- **response.json()**: Parse JSON response
- **candidates**: AI response candidates
- **candidate["content"]["parts"][0]["text"]**: Extract AI text response

### 🎯 Ticket Classification
```python
def classify_ticket(messages):
```
- **classify_ticket**: Categorizes ticket type

```python
    gemini_api_key = os.getenv("GEMINI_API_KEY")
```
- **os.getenv()**: Get environment variable

```python
    if gemini_api_key:
        prompt = f"""Classify the following customer support message into exactly one category:
        
Categories: Billing, Technical, Shipping, General

Messages: {json.dumps(messages)}

Respond with ONLY the category name (no extra text)."""
```
- **f-string**: Formatted string with prompt
- **json.dumps()**: Convert messages to JSON string
- **Categories**: Available classification options

### 😊 Sentiment Detection
```python
def detect_sentiment(messages):
```
- **detect_sentiment**: Analyzes customer emotion

```python
    angry_keywords = [
        'angry', 'furious', 'frustrated', 'disgusted', 'unacceptable', '!!!', 'outrageous', 
        'terrible', 'worst', 'ridiculous', 'useless', 'pathetic', 'disappointed', 'annoyed',
        'irritated', 'mad', 'pissed', 'screwed', 'cheated', 'scam', 'fake', 'broken',
        'garbage', 'crap', 'shit', 'damn', 'hell', 'hate',
        'refund',
        'urgent', 'asap', 'immediately', 'sucks', 'awful', 'horrible'
    ]
```
- **angry_keywords**: Words indicating negative emotion
- **Lists**: Comprehensive keyword sets for sentiment analysis

```python
    happy_keywords = [
        'happy', 'great', 'excellent', 'perfect', 'love', 'thank you', 'appreciate', 
        'wonderful', 'amazing', 'fantastic', 'awesome', 'brilliant', 'satisfied',
        'pleased', 'delighted', 'thrilled', 'impressed', 'helpful',
        'success', 'good', 'nice', 'cool', 'thanks', 'resolved', 'fixed',
        'working', 'glad', 'pleased', 'fantastic', 'perfectly'
    ]
```
- **happy_keywords**: Words indicating positive emotion

```python
    text = ' '.join(messages).lower()
```
- **' '.join(messages)**: Combine all messages
- **.lower()**: Convert to lowercase for matching

```python
    exclamation_count = text.count('!')
    caps_ratio = sum(1 for c in text if c.isupper()) / max(len(text), 1)
```
- **exclamation_count**: Count exclamation marks (urgency indicator)
- **caps_ratio**: Calculate percentage of uppercase letters (anger indicator)

```python
    angry_count = sum(1 for word in angry_keywords if word in text)
    happy_count = sum(1 for word in happy_keywords if word in text)
```
- **sum(1 for word in keywords if word in text)**: Count keyword matches

```python
    if angry_count > happy_count and angry_count >= 2 or exclamation_count >= 3 or caps_ratio > 0.3:
        sentiment = "angry"
    elif happy_count > angry_count and angry_count <= 1:
        sentiment = "happy"
    else:
        sentiment = "neutral"
```
- **Enhanced logic**: Multiple factors for sentiment determination
- **angry_count >= 2**: Require multiple angry words
- **exclamation_count >= 3**: High exclamation usage
- **caps_ratio > 0.3**: More than 30% uppercase

### 📝 Summarization
```python
def summarize_conversation(messages):
```
- **summarize_conversation**: Creates concise summary

```python
    prompt = f"""You are an expert customer support analyst. Create an intelligent, actionable summary of the customer's issue in exactly ONE line.

Analyze the customer's messages and identify:
1. The core problem or need
2. Any urgency or emotional state
3. Specific products/services mentioned

Create a concise summary that helps support staff quickly understand and prioritize the issue.

Messages: {json.dumps(messages)}

Respond with ONLY the intelligent one-line summary (no markdown, no explanations)."""
```
- **Expert persona**: AI acts as support analyst
- **Structured analysis**: Identifies key elements
- **ONE line requirement**: Concise output constraint

### 💬 Reply Generation
```python
def generate_reply(messages, tone="friendly"):
```
- **generate_reply**: Creates customer response
- **tone**: Response style (friendly, formal, apologetic, supportive)

```python
    tone_templates = {
        "friendly": "Thank you for reaching out! We appreciate your message and will do our best to help resolve your issue quickly. Our team is looking into this matter and will get back to you soon.",
        "formal": "We acknowledge receipt of your inquiry. Our support team will review your case and provide a detailed response at your earliest convenience.",
        "apologetic": "We sincerely apologize for the inconvenience you've experienced. We take your concerns seriously and are committed to resolving this matter promptly.",
        "supportive": "We understand your frustration and are here to help. Rest assured, we will work diligently to address your concern and ensure your complete satisfaction."
    }
```
- **tone_templates**: Pre-written responses for different tones
- **Fallback system**: Used when AI is unavailable

---

## database.py

### 📚 Imports & Setup
```python
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
import os
```
- **motor**: Async MongoDB driver
- **MongoClient**: Standard MongoDB driver
- **os**: Environment variables

```python
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
```
- **MONGO_URI**: Database connection string
- **Default**: Local MongoDB if environment variable not set

```python
client = AsyncIOMotorClient(MONGO_URI)
```
- **AsyncIOMotorClient**: Async MongoDB client
- **MONGO_URI**: Connection string

```python
db = client.support_system
tickets_collection = db.tickets
```
- **client.support_system**: Database name
- **db.tickets**: Collection name for tickets

---

# 📂 Frontend Files

## App.jsx

### 📚 Imports & Setup
```javascript
import React, { useState } from 'react';
```
- **React**: React library
- **useState**: React hook for state management

```javascript
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
```
- **BrowserRouter**: Router for navigation
- **Routes/Routes**: Route configuration
- **Navigate**: Redirect component

```javascript
import Dashboard from './pages/Dashboard';
import CreateTicket from './pages/CreateTicket';
import TicketDetail from './pages/TicketDetail';
import Analytics from './pages/Analytics';
```
- **Page imports**: Component imports for routing

### 🎨 App Component
```javascript
function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState(null);
```
- **activeTab**: Current active page/tab
- **selectedTicketId**: ID of selected ticket for detail view

```javascript
  return (
    <Router>
      <div className="min-h-screen bg-slate-950 text-slate-100">
```
- **Router**: Router wrapper
- **min-h-screen**: Full viewport height
- **bg-slate-950**: Dark background color
- **text-slate-100**: Light text color

```javascript
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard setActiveTab={setActiveTab} setSelectedTicketId={setSelectedTicketId} />} />
          <Route path="/create-ticket" element={<CreateTicket />} />
          <Route path="/ticket/:id" element={<TicketDetail ticketId={selectedTicketId} setActiveTab={setActiveTab} />} />
          <Route path="/analytics" element={<Analytics />} />
        </Routes>
```
- **Navigate**: Redirect root to dashboard
- **Route components**: Page routing with props
- **:id**: Dynamic route parameter for ticket ID

---

## Dashboard.tsx

### 📚 Imports & Types
```typescript
import React, { useState, useEffect } from 'react';
import api from '../api';
import TicketCard from '../components/TicketCard';
```
- **React**: React library with hooks
- **api**: Custom API client
- **TicketCard**: Ticket display component

```typescript
interface Ticket {
  ticket_id?: string;
  id?: string;
  name: string;
  email: string;
  messages: string[];
  category: string;
  priority: string;
  sentiment: string;
  summary: string;
  reply: string;
  status: string;
  created_at: string;
}
```
- **interface Ticket**: TypeScript type definition
- **Optional properties**: ticket_id? or id? for flexibility

### 🎨 Dashboard Component
```typescript
const Dashboard: React.FC<DashboardProps> = ({ setActiveTab, setSelectedTicketId }) => {
```
- **React.FC**: Functional component with TypeScript
- **DashboardProps**: Props interface
- **setActiveTab/setSelectedTicketId**: Callback functions

```typescript
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [ticketIdSearch, setTicketIdSearch] = useState<string>('');
```
- **useState<Ticket[]>**: Typed state for tickets array
- **filter**: Current filter (all, angry, high, etc.)
- **search**: General search term
- **ticketIdSearch**: Specific ticket ID search

```typescript
  useEffect(() => {
    fetchTickets();
  }, []);
```
- **useEffect**: Hook for side effects
- **fetchTickets()**: Load tickets on component mount
- **Empty dependency array**: Run once on mount

### 🔄 Data Fetching
```typescript
  const fetchTickets = async () => {
    setLoading(true);
    try {
      const response = await api.get('/tickets');
      setTickets(response.data);
      setError('');
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
      setError('Failed to load tickets. Please try again.');
    } finally {
      setLoading(false);
    }
  };
```
- **async/await**: Asynchronous data fetching
- **api.get()**: GET request to backend
- **try/catch/finally**: Error handling and cleanup

### 🔍 Filtering Logic
```typescript
  const filteredTickets = tickets.filter(ticket => {
    const ticketId = getTicketId(ticket);
    
    // Ticket ID search takes priority
    if (ticketIdSearch.trim()) {
      return ticketId.toLowerCase().includes(ticketIdSearch.toLowerCase());
    }
    
    // General search
    if (search.trim()) {
      const searchLower = search.toLowerCase();
      return (
        ticket.name.toLowerCase().includes(searchLower) ||
        ticket.email.toLowerCase().includes(searchLower) ||
        ticket.messages.some(msg => msg.toLowerCase().includes(searchLower))
      );
    }
    
    // Filter by status/sentiment/priority
    if (filter === 'angry') return ticket.sentiment === 'angry';
    if (filter === 'high') return ticket.priority === 'high';
    if (filter === 'resolved') return ticket.status === 'Resolved';
    
    return true; // 'all' filter
  });
```
- **filter()**: Array filtering method
- **ticketIdSearch**: Priority search by ID
- **search**: General text search across multiple fields
- **filter**: Status/sentiment/priority filtering

### 📧 Email Handling
```typescript
  const handleSendEmail = async (ticket: Ticket) => {
    const ticketId = getTicketId(ticket);
    const replyBody = replyTexts[ticketId];
    if (!replyBody.trim()) {
      setMessage('Please enter a reply message.');
      return;
    }
```
- **handleSendEmail**: Send reply to customer
- **replyTexts[ticketId]**: Get reply text for specific ticket
- **trim()**: Remove whitespace
- **setMessage()**: Set error message

### 🗑️ Delete Function
```typescript
  const handleDelete = async (ticket: Ticket) => {
    const ticketId = getTicketId(ticket);
    
    // Confirmation dialog
    if (!window.confirm(`Are you sure you want to delete this ticket? This action cannot be undone.`)) {
      return;
    }
```
- **handleDelete**: Delete ticket permanently
- **window.confirm()**: Browser confirmation dialog
- **return**: Exit if user cancels

---

## CreateTicket.tsx

### 📚 Imports & State
```typescript
import React, { useState } from 'react';
import api from '../api';
```
- **React**: React library
- **api**: API client for backend calls

```typescript
const CreateTicket = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [messages, setMessages] = useState(['']);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
```
- **name**: Customer name state
- **email**: Customer email state
- **messages**: Array of message inputs
- **loading**: Loading state for submission
- **status**: Status/error message

### 📝 Form Handling
```typescript
  const handleMessageChange = (index: number, value: string) => {
    const newMessages = [...messages];
    newMessages[index] = value;
    setMessages(newMessages);
  };
```
- **handleMessageChange**: Update specific message
- **[...messages]**: Spread operator for array copy
- **setMessages()**: Update state

```typescript
  const addMessage = () => {
    setMessages([...messages, '']);
  };
```
- **addMessage**: Add new message input
- **[...messages, '']**: Add empty string to array

```typescript
  const removeMessage = (index: number) => {
    const newMessages = messages.filter((_, i) => i !== index);
    setMessages(newMessages);
  };
```
- **removeMessage**: Remove message at index
- **filter()**: Filter out specific index

### 🎫 Ticket Submission
```typescript
  const handleCreateTicket = async () => {
    const trimmedMessages = messages.map(message => message.trim()).filter(Boolean);

    if (!name.trim() || !email.trim() || trimmedMessages.length === 0) {
      setStatus('Please enter your name, email, and at least one message.');
      return;
    }
```
- **trimmedMessages**: Clean message array
- **map().filter(Boolean)**: Remove empty messages
- **trim()**: Remove whitespace
- **Validation**: Check required fields

```typescript
    const ticket = {
      name: name.trim(),
      email: email.trim(),
      messages: trimmedMessages,
    };
```
- **ticket**: Payload for API request
- **trim()**: Clean input data

```typescript
    try {
      const response = await api.post('/create-ticket', ticket);
      if (response.data?.ticket_id) {
        setStatus(`Ticket created successfully! Ticket ID: ${response.data.ticket_id}`);
        setName('');
        setEmail('');
        setMessages(['']);
      }
    } catch (error: any) {
      console.error('Create ticket failed', error);
      if (error.response) {
        setStatus(`Server error: ${error.response.status} - ${error.response.data?.detail || error.response.statusText}`);
      } else {
        setStatus('Unable to reach backend. Please ensure the backend is running.');
      }
    } finally {
      setLoading(false);
    }
```
- **api.post()**: POST request to backend
- **response.data?.ticket_id**: Extract ticket ID from response
- **try/catch/finally**: Comprehensive error handling
- **error.response**: Server error details
- **finally**: Always reset loading state

---

## TicketDetail.jsx

### 📚 Imports & State
```javascript
import React, { useState, useEffect } from 'react';
import api from '../api';
import ReplyBox from '../components/ReplyBox';
```
- **React**: React with hooks
- **api**: API client
- **ReplyBox**: Reply composition component

```javascript
const TicketDetail = ({ ticketId, setActiveTab }) => {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState('');
```
- **ticket**: Ticket data state
- **loading**: Loading state for API calls
- **resolving**: Loading state for resolve operation
- **deleting**: Loading state for delete operation
- **message**: Status/error message

### 🔄 Data Fetching
```javascript
  useEffect(() => {
    if (ticketId) {
      fetchTicket();
    } else {
      setTicket(null);
    }
  }, [ticketId]);
```
- **useEffect**: Fetch ticket when ID changes
- **Dependency array**: [ticketId] - run when ticketId changes

```javascript
  const fetchTicket = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/ticket/${ticketId}`);
      setTicket(response.data);
      setMessage('');
    } catch (error) {
      console.error('Failed to fetch ticket:', error);
      setMessage('Failed to load ticket details.');
    } finally {
      setLoading(false);
    }
  };
```
- **fetchTicket**: Get single ticket details
- **api.get()**: GET request with ticket ID
- **Error handling**: Set error message on failure

### ✅ Resolve Function
```javascript
  const handleResolve = async () => {
    if (!ticketId || !ticket) return;
    
    setResolving(true);
    try {
      const response = await api.post(`/tickets/${ticketId}/resolve`);
      
      if (response.data) {
        setTicket({ ...ticket, status: 'Resolved' });
        setMessage('Ticket marked as resolved successfully!');
        
        setTimeout(() => {
          setActiveTab('Dashboard');
        }, 1500);
      }
    } catch (error) {
      console.error('Error resolving ticket:', error);
      setMessage('Failed to resolve ticket. Please try again.');
    } finally {
      setResolving(false);
    }
  };
```
- **handleResolve**: Mark ticket as resolved
- **api.post()**: POST to resolve endpoint
- **{...ticket, status: 'Resolved'}**: Update local state
- **setTimeout()**: Auto-navigate after success

---

# 📚 Libraries & Dependencies

## Backend Dependencies

### FastAPI & Web Framework
```python
fastapi==0.104.1
```
- **Purpose**: Modern, fast web framework for building APIs
- **Features**: Automatic documentation, type hints, async support
- **Usage**: Main web framework for the API server

```python
uvicorn==0.24.0
```
- **Purpose**: ASGI server for running FastAPI
- **Features**: High performance, auto-reload for development
- **Usage**: Serves the FastAPI application

```python
python-multipart==0.0.6
```
- **Purpose**: Handle multipart/form-data requests
- **Features**: File upload support, form parsing
- **Usage**: Handle form submissions and file uploads

### Database & Data
```python
motor==3.3.2
```
- **Purpose**: Async MongoDB driver
- **Features**: Non-blocking database operations
- **Usage**: Async database operations with MongoDB

```python
pymongo==4.6.0
```
- **Purpose**: Standard MongoDB driver
- **Features**: Full MongoDB functionality
- **Usage**: Database connection and operations

```python
pydantic==2.5.0
```
- **Purpose**: Data validation and serialization
- **Features**: Type hints, validation, serialization
- **Usage**: Request/response models and validation

### HTTP & API
```python
httpx==0.25.2
```
- **Purpose**: Async HTTP client
- **Features**: HTTP/2 support, async requests
- **Usage**: Making API calls to Gemini AI

```python
resend==0.8.0
```
- **Purpose**: Email delivery service
- **Features**: Reliable email sending
- **Usage**: Send emails to customers and company

### Environment & Configuration
```python
python-dotenv==1.0.0
```
- **Purpose**: Load environment variables from .env files
- **Features**: Secure configuration management
- **Usage**: Load API keys and settings

## Frontend Dependencies

### React & Core
```json
"react": "^18.2.0"
```
- **Purpose**: React library for UI components
- **Features**: Component-based architecture, hooks
- **Usage**: Main UI framework

```json
"react-dom": "^18.2.0"
```
- **Purpose**: React DOM renderer
- **Features**: DOM manipulation for React
- **Usage**: Render React components to DOM

```json
"react-router-dom": "^6.8.0"
```
- **Purpose**: React routing library
- **Features**: Client-side routing, navigation
- **Usage**: Handle page navigation and routing

### Development & Build
```json
"vite": "^4.5.0"
```
- **Purpose**: Build tool and development server
- **Features**: Fast development, optimized builds
- **Usage**: Development server and production builds

```json
"typescript": "^5.0.0"
```
- **Purpose**: TypeScript compiler
- **Features**: Type safety, better development experience
- **Usage**: Type checking and compilation

### Styling
```json
"tailwindcss": "^3.3.0"
```
- **Purpose**: Utility-first CSS framework
- **Features**: Rapid UI development, responsive design
- **Usage**: Styling and responsive design

### HTTP Client
```json
"axios": "^1.6.0"
```
- **Purpose**: HTTP client for API calls
- **Features**: Promise-based, request/response interceptors
- **Usage**: Make API calls to backend

## Development Tools

### Code Quality
```json
"eslint": "^8.0.0"
```
- **Purpose**: JavaScript/TypeScript linting
- **Features**: Code quality and consistency
- **Usage**: Maintain code standards

```json
"prettier": "^3.0.0"
```
- **Purpose**: Code formatting
- **Features**: Consistent code formatting
- **Usage**: Automatic code formatting

---

# 🎯 Summary

This comprehensive code explanation covers:

1. **Backend Architecture**: FastAPI server with AI integration
2. **Frontend Application**: React-based user interface
3. **AI Features**: Sentiment analysis, classification, summarization
4. **Database Operations**: MongoDB integration with async operations
5. **Email System**: SMTP and Resend integration
6. **Type Safety**: TypeScript throughout frontend
7. **Error Handling**: Comprehensive error management
8. **State Management**: React hooks for UI state
9. **API Design**: RESTful endpoints with proper validation
10. **Security**: Environment variables and input validation

Each component is designed with scalability, maintainability, and user experience in mind, creating a professional AI-powered customer support system.
