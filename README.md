# 🤖 AI-Powered Customer Support System

A cutting-edge, intelligent customer support system that leverages AI to automate ticket management, sentiment analysis, intelligent summarization, and personalized reply generation.

## 🎯 Problem Statement

Customer support teams struggle with high ticket volumes, inconsistent response quality, and inefficient triage processes. This system transforms customer support by automating analysis, prioritization, and response generation while maintaining human oversight for complex issues.

## 🚀 Key Features

- 🧠 **AI-Powered Analysis**: Sentiment detection, classification, and intelligent summarization
- 📧 **Dual Email Automation**: Company notifications + Customer confirmations
- 🎫 **Complete Ticket Lifecycle**: Create → Analyze → Respond → Resolve → Delete
- 🔍 **Advanced Search**: Ticket ID lookup with intelligent filtering
- 📊 **Real-time Dashboard**: Professional UI with sentiment/priority filtering
- 🎨 **Modern Tech Stack**: React + TypeScript + FastAPI + MongoDB + Gemini AI

## 🛠 Tech Stack

### Frontend Technologies
- **React 18** - Modern UI framework with hooks
- **TypeScript** - Type-safe JavaScript development
- **TailwindCSS** - Utility-first CSS framework
- **Vite** - Lightning-fast build tool and dev server
- **Axios** - HTTP client for API communication

### Backend Technologies
- **FastAPI** - Modern, high-performance web framework
- **Python 3.9+** - Backend programming language
- **Uvicorn** - ASGI server for async operations
- **Pydantic** - Data validation and serialization
- **Motor** - Async MongoDB driver

### Database & AI Services
- **MongoDB** - NoSQL document database (local or Atlas)
- **Gemini API** - Google's AI for intelligent analysis
- **SMTP (Gmail)** - Primary email delivery service
- **Resend** - Backup email service for reliability

### Development Tools
- **ESLint** - JavaScript linting
- **PostCSS** - CSS transformation tool

## ✨ Features

### Core Functionality
- **Ticket Creation**: Multi-message ticket submission with customer details
- **Automatic Classification**: Category and priority assignment using AI
- **Sentiment Detection**: Real-time analysis (angry, neutral, happy)
- **Conversation Summarization**: AI-powered message summarization
- **Smart Reply Generation**: Contextual response generation with tone selection
- **Automatic Email Replies**: AI-generated replies sent directly to customers

### User Interface
- **Interactive Dashboard**: Filter and manage tickets efficiently
- **Ticket Detail View**: Chat-format conversation display
- **Reply Builder**: Edit and customize AI-generated responses
- **Analytics Dashboard**: Monitor system performance and metrics
- **Responsive Design**: Mobile-friendly modern UI

### Automation Features
- **Instant Customer Responses**: Automatic email sending on ticket creation
- **Priority Escalation**: Angry customers automatically get high priority
- **Status Management**: Automatic status updates (Open → Replied)

## 🏗 Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend│    │   FastAPI Backend│    │     MongoDB     │
│                 │    │                 │    │                 │
│ - Dashboard     │◄──►│ - /create-ticket│◄──►│ - tickets       │
│ - Create Ticket │    │ - /tickets      │    │   collection    │
│ - Ticket Detail │    │ - /ticket/{id}  │    │                 │
│ - Analytics     │    │ - /generate-reply│    │                 │
│ - Reply Builder │    │ - /send-email   │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                          │
                          ▼
                   ┌─────────────────┐
                   │  External APIs  │
                   │                 │
                   │ - OpenAI API    │
                   │ - Gemini API    │
                   │ - Resend Email  │
                   └─────────────────┘
```

## 📁 Project Structure

```
Project-main/
├── backend/
│   ├── main.py              # FastAPI application and endpoints
│   ├── ai.py                # AI processing functions (classification, sentiment, etc.)
│   ├── database.py          # MongoDB connection and setup
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Navigation component
│   │   │   ├── ReplyBox.jsx        # Reply generation and editing
│   │   │   └── TicketCard.tsx      # Ticket display component
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx        # Main dashboard view
│   │   │   ├── CreateTicket.tsx     # Ticket creation form
│   │   │   ├── TicketDetail.jsx     # Individual ticket view
│   │   │   └── Analytics.jsx        # Analytics dashboard
│   │   ├── api.js            # API client configuration
│   │   └── App.jsx           # Main application component
│   ├── package.json          # Node.js dependencies
│   └── vite.config.js        # Vite configuration
└── README.md                 # This file
```

## 🚀 Setup Instructions

### Prerequisites

Ensure you have the following installed:
- **Python 3.8+** - [Download here](https://www.python.org/downloads/)
- **Node.js 16+** - [Download here](https://nodejs.org/)
- **MongoDB** (local installation or MongoDB Atlas account)
- **OpenAI API Key** - [Get API key](https://platform.openai.com/api-keys)
- **Resend API Key** (optional, for email functionality) - [Get API key](https://resend.com/)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create Python virtual environment:**
   ```bash
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Create `.env` file** in the backend directory:
   ```env
   # Required for AI features
   OPENAI_API_KEY=your_openai_api_key_here
   
   # Database connection
   MONGO_URI=mongodb://localhost:27017
   # Or use MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/
   
   # Optional: Email functionality
   RESEND_API_KEY=your_resend_api_key_here
   
   # Optional: Alternative AI service
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

5. **Start the backend server:**
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   
   The backend will run on http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   
   The frontend will run on http://localhost:5173

## 🔧 Environment Variables

### Backend (.env)
- `OPENAI_API_KEY`: OpenAI API key for AI features (required)
- `MONGO_URI`: MongoDB connection string (required)
- `RESEND_API_KEY`: Resend API key for email sending (optional)
- `GEMINI_API_KEY`: Gemini API key as backup AI service (optional)

### Frontend
No environment variables required. The frontend connects to the backend at `http://localhost:8000` by default.

## 📖 API Endpoints

### Ticket Management
- `POST /create-ticket` - Create a new ticket with automatic AI processing
- `GET /tickets` - Retrieve all tickets
- `GET /ticket/{ticket_id}` - Get specific ticket details
- `POST /generate-reply` - Generate AI reply for a ticket

### Email Functionality
- `POST /tickets/{ticket_id}/send-email` - Send reply to customer

## 🎯 Usage Workflow

1. **Start both servers** (backend on port 8000, frontend on port 5173)
2. **Open the frontend** in your browser at http://localhost:5173
3. **Create a new ticket:**
   - Enter customer name and email
   - Add one or more messages describing the issue
   - Submit the form
4. **Automatic Processing:**
   - AI analyzes the messages
   - Generates classification, priority, and sentiment
   - Creates a summary and reply
   - Automatically emails the reply to the customer
   - Updates ticket status to "Replied"
5. **Manage tickets:**
   - View all tickets on the dashboard
   - Filter by status, priority, or search
   - Click on tickets to view details
   - Edit and customize replies if needed
6. **Monitor performance:**
   - Check analytics for system metrics
   - Track response times and customer satisfaction

## 🧪 Testing

### Test API Endpoints
```bash
# Test ticket creation
curl -X POST "http://localhost:8000/create-ticket" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Customer",
    "email": "test@example.com",
    "messages": ["I need help with my account"]
  }'

# Get all tickets
curl -X GET "http://localhost:8000/tickets"
```

### Test with Python Scripts
Use the provided test scripts:
- `test_api.py` - Basic API testing
- `test_email_flow.py` - Test automatic email functionality
- `check_tickets.py` - View ticket data

## 🔍 Code Explanation

### Backend Components

#### main.py
- **FastAPI Application**: Main application with all API endpoints
- **Ticket Creation**: `/create-ticket` endpoint with automatic AI processing
- **Email Automation**: Automatic email sending to customers
- **Data Models**: Pydantic models for request/response validation

#### ai.py
- **Classification**: Categorizes tickets (Technical, Billing, General, etc.)
- **Sentiment Analysis**: Detects customer emotions (angry, neutral, happy)
- **Summarization**: Creates concise summaries of conversations
- **Reply Generation**: Generates contextual responses with different tones

#### database.py
- **MongoDB Connection**: Database connection and configuration
- **Collection Management**: Handles ticket data storage and retrieval

### Frontend Components

#### App.jsx
- **Main Application**: Root component with routing and state management
- **Hero Section**: Welcome message and description
- **Tab Navigation**: Manages different views (Dashboard, Create Ticket, etc.)

#### Dashboard.tsx
- **Ticket Management**: Display and filter all tickets
- **Quick Actions**: Inline reply editing and sending
- **Real-time Updates**: Automatic data refresh

#### CreateTicket.tsx
- **Ticket Form**: Multi-message ticket creation
- **Validation**: Form validation and error handling
- **Success Feedback**: Confirmation messages

#### TicketDetail.jsx
- **Detailed View**: Complete ticket information display
- **Reply Integration**: Full reply builder integration
- **Status Management**: Track ticket lifecycle

#### ReplyBox.jsx
- **AI Reply Generation**: Generate replies with different tones
- **Email Integration**: Send replies directly to customers
- **Edit Functionality**: Customize AI-generated responses

## 🚀 Deployment

### Backend Deployment
1. Set up production environment variables
2. Install dependencies: `pip install -r requirements.txt`
3. Use production ASGI server: `gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker`
4. Configure reverse proxy (nginx/Apache)

### Frontend Deployment
1. Build for production: `npm run build`
2. Deploy `dist/` folder to static hosting service
3. Configure API endpoint if backend is on different domain

### Database
- Use MongoDB Atlas for production
- Configure proper indexes for performance
- Set up backup and monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test thoroughly
4. Commit your changes: `git commit -m 'Add amazing feature'`
5. Push to the branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

**Backend won't start:**
- Check Python version (3.8+ required)
- Verify all dependencies installed: `pip install -r requirements.txt`
- Check environment variables in `.env` file

**Frontend connection errors:**
- Ensure backend is running on port 8000
- Check for CORS issues in browser console
- Verify API endpoint configuration

**Database connection issues:**
- Verify MongoDB URI is correct
- Check network connectivity
- Ensure MongoDB is running (local) or Atlas credentials are valid

**Email not sending:**
- Verify Resend API key is valid
- Check email domain verification in Resend dashboard
- Review backend logs for error messages

**AI features not working:**
- Verify OpenAI API key is valid and has credits
- Check API rate limits
- Review backend logs for AI processing errors

### Getting Help

- Check the browser console for frontend errors
- Review backend terminal logs for server errors
- Verify all environment variables are set correctly
- Test API endpoints individually using curl or Postman

---

**Built with ❤️ using modern web technologies**

