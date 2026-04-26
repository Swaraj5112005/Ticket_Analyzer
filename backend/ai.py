import os
import httpx
import json
import logging

logger = logging.getLogger(__name__)

def call_gemini_api(prompt, gemini_api_key):
    """Helper function to call Gemini API with a prompt"""
    if not gemini_api_key:
        return None
    try:
        url = f"https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key={gemini_api_key}"
        headers = {"Content-Type": "application/json"}
        payload = {
            "contents": [{
                "parts": [{"text": prompt}]
            }]
        }
        response = httpx.post(url, json=payload, headers=headers, timeout=30.0)
        response.raise_for_status()
        result = response.json()
        
        # Extract the generated text from the response
        if "candidates" in result and len(result["candidates"]) > 0:
            candidate = result["candidates"][0]
            if "content" in candidate and "parts" in candidate["content"]:
                return candidate["content"]["parts"][0]["text"]
    except Exception as e:
        logger.error(f"Gemini API error: {e}")
    return None

def classify_ticket(messages):
    """Classify ticket using Gemini API or fallback to keyword matching"""
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    
    if gemini_api_key:
        prompt = f"""Analyze the following customer support messages and classify them.
        
Messages: {json.dumps(messages)}

Respond with ONLY a JSON object in this format (no markdown, no extra text):
{{"category": "Billing|Technical|Shipping|General", "priority": "low|medium|high"}}

Be strict with the format."""
        response = call_gemini_api(prompt, gemini_api_key)
        if response:
            try:
                result = json.loads(response)
                return result.get("category", "General"), result.get("priority", "medium")
            except json.JSONDecodeError:
                logger.error(f"Failed to parse Gemini response: {response}")

    # Fallback: use keyword matching for category and priority determination
    text = ' '.join(messages).lower()
    
    # Determine category based on keywords
    if any(word in text for word in ['billing', 'payment', 'charge', 'invoice', 'refund']):
        category = "Billing"
    elif any(word in text for word in ['broken', 'not working', 'error', 'crash', 'bug']):
        category = "Technical"
    elif any(word in text for word in ['ship', 'delivery', 'order', 'tracking']):
        category = "Shipping"
    else:
        category = "General"
    
    # Determine priority based on sentiment keywords
    if any(word in text for word in ['urgent', 'asap', 'immediately', '!!']):
        priority = "high"
    elif any(word in text for word in ['soon', 'please', 'important']):
        priority = "medium"
    else:
        priority = "low"
    
    return category, priority

def detect_sentiment(messages):
    """Detect sentiment using Gemini API or fallback to enhanced keyword matching"""
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    
    if gemini_api_key:
        prompt = f"""Analyze the sentiment of the following customer messages.
        
Messages: {json.dumps(messages)}

Respond with ONLY the sentiment word (no markdown, no extra text):
- angry
- happy
- neutral"""
        response = call_gemini_api(prompt, gemini_api_key)
        if response:
            sentiment = response.strip().lower()
            if sentiment in ['angry', 'happy', 'neutral']:
                logger.info(f"Gemini detected sentiment: {sentiment}")
                return sentiment
    
    # Enhanced fallback: use comprehensive keyword matching for sentiment
    text = ' '.join(messages).lower()
    
    # Expanded angry indicators (removed overlap with happy keywords)
    angry_keywords = [
        'angry', 'furious', 'frustrated', 'disgusted', 'unacceptable', '!!!', 'outrageous', 
        'terrible', 'worst', 'ridiculous', 'useless', 'pathetic', 'disappointed', 'annoyed',
        'irritated', 'mad', 'pissed', 'screwed', 'cheated', 'scam', 'fake', 'broken',
        'garbage', 'crap', 'shit', 'damn', 'hell', 'hate',
        'refund',
        'urgent', 'asap', 'immediately', 'sucks', 'awful', 'horrible'
    ]
    
    # Expanded happy indicators (removed overlap with angry keywords)  
    happy_keywords = [
        'happy', 'great', 'excellent', 'perfect', 'love', 'thank you', 'appreciate', 
        'wonderful', 'amazing', 'fantastic', 'awesome', 'brilliant', 'satisfied',
        'pleased', 'delighted', 'thrilled', 'impressed', 'helpful',
        'success', 'good', 'nice', 'cool', 'thanks', 'resolved', 'fixed',
        'working', 'glad', 'pleased', 'fantastic', 'perfectly'
    ]
    
    # Check for multiple exclamation marks and caps (indicates strong emotion)
    exclamation_count = text.count('!')
    caps_ratio = sum(1 for c in text if c.isupper()) / max(len(text), 1)
    
    # Count keyword matches
    angry_count = sum(1 for word in angry_keywords if word in text)
    happy_count = sum(1 for word in happy_keywords if word in text)
    
    # Determine sentiment with enhanced logic
    if angry_count > happy_count and angry_count >= 2 or exclamation_count >= 3 or caps_ratio > 0.3:
        sentiment = "angry"
    elif happy_count > angry_count and angry_count <= 1:
        sentiment = "happy"
    else:
        sentiment = "neutral"
    
    return sentiment

def summarize_conversation(messages):
    """Summarize conversation using Gemini API or fallback to first message"""
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    
    if gemini_api_key:
        prompt = f"""You are an expert customer support analyst. Create an intelligent, actionable summary of the customer's issue in exactly ONE line.

Analyze the customer's messages and identify:
1. The core problem or need
2. Any urgency or emotional state
3. Specific products/services mentioned

Create a concise summary that helps support staff quickly understand and prioritize the issue.

Messages: {json.dumps(messages)}

Respond with ONLY the intelligent one-line summary (no markdown, no explanations)."""
        response = call_gemini_api(prompt, gemini_api_key)
        if response:
            return response.strip()
    
    # Fallback: create intelligent summary using keyword analysis
    if messages:
        text = ' '.join(messages).lower()
        
        # Intelligent keyword extraction
        problem_keywords = ['login', 'password', 'account', 'payment', 'billing', 'error', 'broken', 'not working', 'cannot', 'unable', 'issue', 'problem']
        urgency_keywords = ['urgent', 'asap', 'immediately', 'emergency', 'critical', 'soon', 'quickly']
        product_keywords = ['software', 'app', 'website', 'service', 'subscription', 'product']
        
        # Extract key elements
        main_problem = "unknown issue"
        for keyword in problem_keywords:
            if keyword in text:
                main_problem = keyword.replace('_', ' ')
                break
        
        urgency = ""
        for keyword in urgency_keywords:
            if keyword in text:
                urgency = f"URGENT: "
                break
        
        # Create intelligent summary
        intelligent_summary = f"{urgency}Customer experiencing {main_problem} requiring assistance"
        return intelligent_summary[:80] + "..." if len(intelligent_summary) > 80 else intelligent_summary
    return "No message content"

def generate_reply(messages, tone="friendly"):
    """Generate reply using Gemini API or fallback to template-based response"""
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    
    if gemini_api_key:
        prompt = f"""Generate a customer support reply for the following messages.
        
Messages: {json.dumps(messages)}
Tone: {tone}

Respond with ONLY the reply message (no markdown, no extra text)."""
        response = call_gemini_api(prompt, gemini_api_key)
        if response:
            return response.strip()
    
    # Fallback: generate template-based response based on tone
    tone_templates = {
        "friendly": "Thank you for reaching out! We appreciate your message and will do our best to help resolve your issue quickly. Our team is looking into this matter and will get back to you soon.",
        "formal": "We acknowledge receipt of your inquiry. Our support team will review your case and provide a detailed response at your earliest convenience.",
        "apologetic": "We sincerely apologize for the inconvenience you've experienced. We take your concerns seriously and are committed to resolving this matter promptly.",
        "supportive": "We understand your frustration and are here to help. Rest assured, we will work diligently to address your concern and ensure your complete satisfaction."
    }
    
    return tone_templates.get(tone, tone_templates["friendly"])