# AI-Powered Customer Support System

## 🎯 Project Overview

An intelligent customer support ticket management system that leverages AI to automate ticket analysis, sentiment detection, and response generation, providing efficient and professional customer service.

## 🏗️ Tech Stack

### **Backend Technologies**
- **Python 3.9+** - Core backend language
- **FastAPI** - Modern, fast web framework for APIs
- **MongoDB** - NoSQL database for ticket storage
- **Motor** - Async MongoDB driver
- **Gemini API** - Google's AI for content generation
- **SMTP/Resend** - Email delivery services
- **Python-Multipart** - File upload handling
- **Uvicorn** - ASGI server

### **Frontend Technologies**
- **React 18** - Modern UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **Axios** - HTTP client for API calls
- **React Router** - Client-side routing

### **Development & Deployment**
- **Node.js** - Frontend runtime
- **Python Virtual Environment** - Backend isolation
- **REST API Architecture** - Scalable design
- **Responsive Design** - Mobile-friendly interface

## 🔄 System Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API    │    │   External      │
│   (React)       │◄──►│   (FastAPI)      │◄──►│   Services      │
│                 │    │                  │    │                 │
│ • Dashboard     │    │ • Ticket CRUD    │    │ • Gemini AI     │
│ • Ticket Detail │    │ • AI Analysis    │    │ • SMTP/Resend   │
│ • Create Ticket │    │ • Email Sending  │    │ • MongoDB       │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## 🚀 Core Features

### **1. Intelligent Ticket Management**
- **Automatic Ticket Creation**: Customers submit issues via web form
- **Real-time Processing**: Instant AI analysis upon submission
- **Ticket Lifecycle**: Open → In Progress → Resolved → Deleted
- **Status Tracking**: Visual indicators for ticket states

### **2. AI-Powered Analysis**
- **Sentiment Detection**: Identifies angry, happy, or neutral customers
- **Priority Assignment**: High/Medium/Low based on content analysis
- **Category Classification**: Billing, Technical, Shipping, General
- **Conversation Summarization**: AI-generated ticket summaries

### **3. Smart Response Generation**
- **Context-Aware Replies**: AI generates personalized responses
- **Tone Adjustment**: Friendly, Formal, Apologetic, Supportive
- **Template Fallbacks**: Professional responses when AI is unavailable
- **Reply Customization**: Support team can edit AI suggestions

### **4. Automated Email System**
- **Dual Email Flow**: Company notifications + Customer confirmations
- **SMTP Integration**: Direct email delivery with Gmail
- **Fallback System**: Resend service when SMTP fails
- **Professional Templates**: HTML email designs

### **5. Advanced Search & Filtering**
- **Ticket ID Search**: Quick lookup by unique identifier
- **Sentiment Filtering**: View angry customers for priority attention
- **Priority Filtering**: Focus on high-priority issues
- **Status Filtering**: Track resolved vs active tickets

### **6. User-Friendly Interface**
- **Modern Dashboard**: Clean, intuitive design
- **Real-time Updates**: Instant status changes
- **Responsive Layout**: Works on all devices
- **Error Handling**: Graceful user feedback

## 🧠 AI Integration Details

### **Gemini API Usage**
```python
# Sentiment Analysis
prompt = "Analyze the sentiment of customer messages..."
response = call_gemini_api(prompt, gemini_api_key)

# Category Classification  
prompt = "Classify ticket into Billing|Technical|Shipping|General..."
response = call_gemini_api(prompt, gemini_api_key)

# Reply Generation
prompt = "Generate customer support reply with {tone} tone..."
response = call_gemini_api(prompt, gemini_api_key)
```

### **Fallback Systems**
- **Keyword-Based Sentiment**: Enhanced word matching
- **Template-Based Replies**: Professional canned responses
- **Rule-Based Classification**: Logic-based categorization
- **Error Handling**: Graceful degradation

## 📧 Email Workflow

### **Two-Step Email Process**
```
Customer Creates Ticket
         ↓
┌─────────────────────────────────────────┐
│  1. Company Notification (Internal)      │
│  • Customer details                     │
│  • AI analysis results                  │
│  • Suggested reply                      │
│  • Priority level                       │
└─────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────┐
│  2. Customer Confirmation (External)   │
│  • Personalized greeting                │
│  • Ticket reference number              │
│  • Expected response timeline           │
│  • Professional branding                │
└─────────────────────────────────────────┘
         ↓
Team Reviews & Sends Personalized Reply
```

### **Email Delivery Architecture**
- **Primary**: Gmail SMTP with app password
- **Fallback**: Resend API service
- **Mock Mode**: Development/testing without emails
- **Error Recovery**: Automatic fallback switching

## 🗃️ Database Schema

### **Ticket Document Structure**
```json
{
  "ticket_id": "uuid-string",
  "name": "Customer Name",
  "email": "customer@example.com", 
  "messages": ["Message 1", "Message 2"],
  "category": "Billing|Technical|Shipping|General",
  "priority": "high|medium|low",
  "sentiment": "angry|happy|neutral",
  "summary": "AI-generated summary",
  "reply": "AI-generated response",
  "status": "Open|Replied|Resolved",
  "created_at": "ISO-timestamp"
}
```

## 🔧 Development Setup

### **Backend Setup**
```bash
# Clone and setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Environment variables
cp .env.example .env
# Edit .env with your API keys

# Run server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### **Frontend Setup**
```bash
# Clone and setup
cd frontend
npm install

# Run development server
npm run dev
# Access at http://localhost:5174
```

### **Required Environment Variables**
```env
GEMINI_API_KEY=your_gemini_api_key
RESEND_API_KEY=your_resend_api_key
GMAIL_APP_PASSWORD=your_gmail_app_password
MONGODB_URI=mongodb://localhost:27017/support_system
```

## 📊 API Endpoints

### **Ticket Management**
- `POST /create-ticket` - Create new support ticket
- `GET /tickets` - List all tickets
- `GET /ticket/{ticket_id}` - Get specific ticket
- `DELETE /tickets/{ticket_id}` - Delete ticket
- `POST /tickets/{ticket_id}/resolve` - Mark as resolved

### **Email Operations**
- `POST /tickets/{ticket_id}/send-email` - Send reply to customer
- `POST /generate-reply` - Generate AI response

### **AI Analysis**
- Sentiment detection (integrated in ticket creation)
- Category classification (integrated in ticket creation)
- Reply generation (integrated in ticket creation)

## 🎨 UI/UX Design

### **Design Principles**
- **Clean Interface**: Minimal, professional design
- **Color Coding**: Green for success, red for danger, blue for info
- **Responsive**: Mobile-first approach
- **Accessibility**: Semantic HTML, ARIA labels

### **Key Components**
- **Dashboard**: Ticket overview with filters and search
- **Ticket Cards**: Compact ticket information display
- **Ticket Detail**: Full conversation and management
- **Create Ticket Form**: Customer-facing submission
- **Reply Builder**: AI-assisted response composition

## 🔒 Security Considerations

### **Data Protection**
- **API Key Security**: Environment variable storage
- **Input Validation**: Sanitized user inputs
- **Error Handling**: No sensitive data in error messages
- **Email Security**: SMTP with app passwords

### **Best Practices**
- **CORS Configuration**: Proper cross-origin settings
- **Rate Limiting**: Prevent API abuse
- **Input Sanitization**: XSS prevention
- **Secure Headers**: HTTP security headers

## 📈 Performance Optimizations

### **Backend Optimizations**
- **Async Operations**: Non-blocking I/O with FastAPI
- **Database Indexing**: Efficient ticket queries
- **Connection Pooling**: MongoDB connection management
- **Caching Strategy**: AI response caching

### **Frontend Optimizations**
- **Code Splitting**: Lazy loading components
- **State Management**: Efficient React state usage
- **Bundle Optimization**: Vite build optimizations
- **Image Optimization**: Responsive images

## 🚀 Deployment Strategy

### **Development Environment**
- **Local Development**: Docker Compose setup
- **Hot Reload**: Instant code changes
- **Mock Services**: Development without external dependencies

### **Production Deployment**
- **Backend**: FastAPI on cloud server
- **Frontend**: Static files on CDN
- **Database**: MongoDB Atlas or self-hosted
- **Email**: Production SMTP configuration

## 🧪 Testing Strategy

### **Backend Testing**
- **Unit Tests**: Individual function testing
- **Integration Tests**: API endpoint testing
- **AI Testing**: Sentiment and reply generation accuracy
- **Email Testing**: SMTP and fallback systems

### **Frontend Testing**
- **Component Tests**: React component testing
- **E2E Tests**: Full user journey testing
- **Responsive Testing**: Mobile device compatibility
- **Accessibility Tests**: WCAG compliance

## 📋 Future Enhancements

### **Planned Features**
- **Multi-language Support**: Internationalization
- **File Attachments**: Image/document uploads
- **Live Chat Integration**: Real-time customer chat
- **Analytics Dashboard**: Detailed metrics and reporting
- **Mobile App**: Native iOS/Android applications
- **API Rate Limiting**: Enhanced security
- **Ticket Escalation**: Multi-level support workflow

### **AI Improvements**
- **Custom Model Training**: Domain-specific AI
- **Multi-turn Conversations**: Context-aware dialogues
- **Emotion Detection**: Advanced sentiment analysis
- **Automated Triage**: Intelligent ticket routing

## 🎯 Business Value

### **Customer Experience**
- **24/7 Availability**: Instant ticket creation and confirmation
- **Professional Responses**: AI-assisted, high-quality replies
- **Quick Resolution**: Efficient ticket processing
- **Transparency**: Clear status tracking

### **Operational Efficiency**
- **Reduced Workload**: AI handles initial analysis and drafting
- **Consistent Quality**: Standardized response templates
- **Priority Management**: Focus on angry/high-priority customers
- **Scalability**: Handle increased ticket volume

### **Cost Benefits**
- **Reduced Staffing Needs**: AI automation reduces manual work
- **Faster Response Times**: Improved customer satisfaction
- **Better Resource Allocation**: Team focuses on complex issues
- **Professional Image**: Consistent, high-quality communication

---

## 📞 Support & Contact

This project demonstrates modern AI integration in customer support, combining cutting-edge technology with practical business solutions. The system is designed to be scalable, maintainable, and user-friendly while providing exceptional customer service capabilities.

**Built with ❤️ using React, FastAPI, and AI technologies**
