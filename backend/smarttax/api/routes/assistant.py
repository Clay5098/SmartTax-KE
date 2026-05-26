import re
from functools import lru_cache
from pathlib import Path

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from smarttax.api.deps import current_user, db_session
from smarttax.models.chat import ChatMessage, ChatSession
from smarttax.models.user import User

router = APIRouter()


TAX_KEYWORDS = {
    # Core tax terms
    "kra", "itax", "pin", "paye", "vat", "withholding", "wht", "excise",
    "turnover tax", "tot", "income tax", "return", "returns", "nil return",
    "compliance", "tax", "relief", "deduction", "assessment", "penalty",
    "audit", "audits",

    # Common variations and typos
    "k.r.a", "k r a", "i tax", "i-tax", "p.i.n", "p i n", "paye",
    "v.a.t", "v a t", "wit holding", "wit-holding", "exice", "exise",
    "turnover", "t.o.t", "t o t", "income", "retun", "retuns", "retur",
    "complaince", "complience", "deduction", "penality", "penelty",
    "audt", "audits",

    # Related terms
    "revenue", "authority", "filing", "file", "submit", "payment", "pay",
    "register", "registration", "deadline", "due date", "fine", "fee",
    "obligation", "requirement", "compliance", "enforcement", "notice",
    "certificate", "permit", "license", "business", "company", "firm",
    "employer", "employee", "salary", "wage", "income", "profit", "loss",
    "expense", "receipt", "invoice", "record", "document", "form",
}


def _normalize(text: str) -> str:
    """Enhanced normalization to handle typos and poor grammar."""
    text = text.lower().strip()
    # Remove extra whitespace and normalize punctuation
    text = re.sub(r'\s+', ' ', text)
    text = re.sub(r'[^\w\s]', ' ', text)  # Replace punctuation with spaces
    text = re.sub(r'\s+', ' ', text)  # Clean up multiple spaces again
    return text


def _contains_any(text: str, keywords: set) -> bool:
    """Check if text contains any of the keywords, with fuzzy matching."""
    text_words = set(text.split())
    # Direct match first
    if any(k in text for k in keywords):
        return True

    # Fuzzy matching - only for words that are similar in length and structure
    for word in text_words:
        for keyword in keywords:
            # Skip single character matches to avoid false positives
            if len(word) < 3 or len(keyword) < 3:
                continue
            # Check if keyword is contained in word (handles typos like "audt" in "audit")
            # But require minimum length match to avoid "vat" matching "pay"
            if len(keyword) >= 4 and keyword in word:
                return True
            # Or if word is contained in keyword
            if len(word) >= 4 and word in keyword:
                return True

    return False


def is_tax_related(message: str) -> bool:
    """Enhanced tax-related detection with better grammar and typo tolerance."""
    t = _normalize(message)
    if not t:
        return False

    # Check for tax-related keywords with fuzzy matching
    return _contains_any(t, TAX_KEYWORDS)


def classify_intent(message: str) -> str:
    """Enhanced intent classification with typo tolerance and flexible grammar."""
    t = _normalize(message)

    # Compliance Intent - check first (for penalty/consequence queries)
    compliance_keywords = {
        "penalty", "fine", "audit", "compliance", "deadline", "late", "enforcement",
        "penality", "penelty", "fin", "audt", "audits", "complaince", "complience",
        "deadlin", "due date", "late", "overdue", "punish", "sanction", "rule",
        "regulation", "law", "legal", "obligation", "requirement", "must", "should",
        "no pay", "not pay", "dont pay", "haven't pay", "miss", "missed", "what happen",
        "what happens", "consequence", "charge", "interest", "compound"
    }
    if _contains_any(t, compliance_keywords):
        return "compliance"

    # Payment Intent - check next
    payment_keywords = {
        "pay", "payment", "mpesa", "paybill", "remit", "settle", "money",
        "paymnt", "m-pesa", "pesa", "paybil", "transfer", "bank", "settle",
        "remit", "how to pay", "payment", "fee", "charge", "cost"
    }
    if _contains_any(t, payment_keywords):
        return "payment"

    # Registration Intent - check last (broader terms)
    registration_keywords = {
        "register", "pin", "get pin", "apply for", "new taxpayer", "business registration",
        "regster", "regist", "p.i.n", "p i n", "apply", "sign up", "join", "enroll",
        "taxpayer", "new", "start", "begin", "how to get", "obtain", "acquire"
    }
    if _contains_any(t, registration_keywords):
        return "registration"

    # General Knowledge Intent (default) - expanded keywords
    general_keywords = {
        "what is", "what are", "explain", "tell me", "how does", "meaning",
        "definit", "whats", "wat is", "explain", "describe", "about", "regarding"
    }
    if _contains_any(t, general_keywords):
        return "general"

    # Default to general if no specific intent detected
    return "general"


def format_response(intent: str, knowledge_snippet: str, query: str) -> str:
    """Format response according to strict rules with 4-section structure."""

    # Section 1: Direct Answer (Simple Explanation)
    direct_answer = ""
    if intent == "registration":
        direct_answer = "To register for KRA PIN, you need to apply through the iTax portal or KRA offices with required documents."
    elif intent == "filing":
        direct_answer = "Tax returns are filed through the iTax portal with your PIN and required financial information."
    elif intent == "payment":
        direct_answer = "Tax payments can be made via M-Pesa, bank transfer, or KRA paybill numbers."
    elif intent == "compliance":
        direct_answer = "KRA enforces compliance through penalties, audits, and legal action for non-compliance."
    else:  # general
        direct_answer = knowledge_snippet[:200] + "..." if len(knowledge_snippet) > 200 else knowledge_snippet

    # Section 2: Step-by-Step Guide (if applicable)
    steps = ""
    if intent == "registration":
        steps = """[STEP-BY-STEP GUIDE]
1. Visit iTax portal (itax.kra.go.ke) or nearest KRA office
2. Select 'Register as Taxpayer' option
3. Fill in personal/business details
4. Upload required documents (ID, business license if applicable)
5. Pay registration fee (KES 1,000 for individuals)
6. Receive PIN via email/SMS within 14 days"""
    elif intent == "filing":
        steps = """[STEP-BY-STEP GUIDE]
1. Log in to iTax portal with your PIN
2. Select appropriate return type (PAYE, VAT, Income Tax)
3. Fill in all required fields accurately
4. Upload supporting documents if needed
5. Review and submit the return
6. Keep acknowledgment receipt for records"""
    elif intent == "payment":
        steps = """[STEP-BY-STEP GUIDE]
1. Get payment details from iTax or KRA notice
2. Use M-Pesa: Go to Pay Bill, enter 572572, account number from notice
3. Or use bank transfer to KRA account
4. Keep payment confirmation (M-Pesa receipt/transaction ID)
5. Verify payment status in iTax portal"""
    else:
        steps = ""  # No steps for compliance or general knowledge

    # Section 3: Key Notes / Warnings
    warnings = """[KEY NOTES / WARNINGS]
• Filing deadlines: Monthly VAT (20th), Annual Income Tax (30th June)
• Late filing penalties: KES 1,000-10,000 plus 5% of tax owed
• Always keep records for 5 years minimum
• Consult KRA website for latest updates and requirements
• Professional tax advice recommended for complex situations"""

    # Section 4: Optional Clarification
    clarification = """[OPTIONAL CLARIFICATION]
Are you employed or self-employed? Are you registered for KRA PIN? Do you need calculation or filing help?"""

    # Combine all sections
    response_parts = [f"[DIRECT ANSWER]\n{direct_answer}"]
    if steps:
        response_parts.append(steps)
    response_parts.extend([warnings, clarification])

    return "\n\n".join(response_parts)


STOP_WORDS = {
    "what",
    "who",
    "when",
    "where",
    "why",
    "how",
    "is",
    "are",
    "the",
    "and",
    "for",
    "that",
    "this",
    "with",
    "from",
    "you",
    "your",
    "can",
    "will",
    "all",
    "any",
    "not",
    "but",
    "has",
    "have",
    "had",
    "was",
    "were",
}

DIRECT_TOPIC_ANSWERS = {
    "kra pin": "To apply for KRA PIN, use the iTax portal or visit a KRA office with your ID and business registration documents.",
    "kra nokia": "To apply for KRA PIN, use the iTax portal or visit a KRA office with your ID and business registration documents.",
    "payee": "PAYE is the Pay As You Earn income tax deducted from salaries by employers and remitted to KRA.",
    "paye": "PAYE is the Pay As You Earn income tax deducted from salaries by employers and remitted to KRA.",
    "vat": "VAT is a consumption tax at 16% for most goods and services in Kenya, charged on sales and offset by input VAT on purchases.",
    "income tax": "Income tax is paid on taxable profit or salary and is filed through the iTax portal using your KRA PIN.",
    "withholding": "Withholding tax is deducted at source on certain payments and remitted to KRA by the payer.",
    "tax return": "A tax return is filed through iTax to report income, expenses, VAT, or PAYE liabilities for a specific period.",
    "itax": "iTax is KRA's online portal for registering, filing returns, making payments, and checking tax status.",
}


def find_direct_topic_answer(query: str) -> str | None:
    normalized = _normalize(query)
    for key, answer in DIRECT_TOPIC_ANSWERS.items():
        if key in normalized:
            return answer
    return None


def _tokenize(text: str) -> list[str]:
    """Enhanced tokenization with better handling of typos and variations."""
    tokens = []
    for w in re.split(r"[^a-z0-9]+", _normalize(text)):
        w = w.strip()
        if len(w) > 1 and w not in STOP_WORDS:  # Reduced minimum length for typo tolerance
            tokens.append(w)
    return tokens


@lru_cache(maxsize=1)
def _load_kb() -> list[tuple[str, str]]:
    # backend/smarttax/api/routes/assistant.py -> backend
    kb_dir = Path(__file__).resolve().parents[3] / "knowledge"
    if not kb_dir.exists():
        return []

    docs: list[tuple[str, str]] = []
    for path in sorted(kb_dir.glob("**/*")):
        if path.is_dir():
            continue
        if path.suffix.lower() not in {".md", ".txt"}:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except Exception:
            continue
        docs.append((path.name, text))
    return docs


def _clean_markdown(text: str) -> str:
    text = re.sub(r"(^|\n)#+\s*", r"\1", text)
    text = re.sub(r"(\*\*|__)(.*?)\1", r"\2", text)
    text = re.sub(r"(^|\n)[\-\+\*]\s+", r"\1", text)
    text = re.sub(r"(^|\n)\d+\.\s+", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"\*(.*?)\*", r"\1", text)
    text = re.sub(r"_([^_]+)_", r"\1", text)
    return text.strip()


def kb_search(query: str, limit: int = 1) -> list[dict]:
    tokens = set(_tokenize(query))
    if not tokens:
        return []

    hits: list[tuple[int, str, str, int]] = []  # score, title, snippet, position
    for title, text in _load_kb():
        paragraphs = re.split(r"\n\s*\n", text)
        for i, para in enumerate(paragraphs):
            para_clean = para.strip()
            if len(para_clean) < 40:
                continue
            # Skip title paragraphs (start with # and are short)
            if para_clean.startswith('#') and len(para_clean) < 100:
                continue

            norm_para = _normalize(para_clean)
            score = sum(1 for t in tokens if t in norm_para)
            title_norm = _normalize(title.replace('-', ' ').replace('_', ' ').replace('.md', ''))
            title_score = sum(1 for t in tokens if t in title_norm)
            score += title_score * 2
            is_definition = norm_para.startswith("## what is") or norm_para.startswith("### what is")

            if is_definition:
                if any(t in norm_para for t in tokens):
                    score += 10  # High priority for matching definition sections
                elif title_score:
                    score += 5  # Title-based relevance for definition sections
            elif score and i < 2:  # Only first paragraph gets early boost
                score += 1

            if score:
                hits.append((score, title, para_clean, i))

    hits.sort(key=lambda x: (-x[0], x[3]))  # Sort by score desc, then position asc
    out: list[dict] = []
    for score, title, snippet, position in hits[:limit]:
        # Truncate to first 900 chars to include definition + key context
        clean_snippet = _clean_markdown(snippet[:900].strip())
        if clean_snippet.endswith(","):
            clean_snippet = clean_snippet[:-1]
        out.append({"title": title, "snippet": clean_snippet})
    return out


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    session_id: int | None = None


class ChatOut(BaseModel):
    session_id: int
    in_scope: bool
    reply: str
    sources: list[dict] = []


@router.post("/chat", response_model=ChatOut)
def chat(
    payload: ChatIn,
    session: Session = Depends(db_session),
    user: User = Depends(current_user),
) -> ChatOut:
    message = payload.message.strip()

    if payload.session_id is None:
        chat_session = ChatSession(user_id=user.id)
        session.add(chat_session)
        session.commit()
        session.refresh(chat_session)
        session_id = chat_session.id
    else:
        chat_session = session.get(ChatSession, payload.session_id)
        if chat_session is None or chat_session.user_id != user.id:
            # start a new session instead of leaking existence
            chat_session = ChatSession(user_id=user.id)
            session.add(chat_session)
            session.commit()
            session.refresh(chat_session)
        session_id = chat_session.id

    session.add(ChatMessage(session_id=session_id, role="user", content=message))

    in_scope = is_tax_related(message)
    if not in_scope:
        reply = (
            "I can help with KRA / iTax and tax compliance questions only. "
            "Please ask something related to tax, iTax, PIN, PAYE, VAT, returns, or compliance."
        )
        sources: list[dict] = []
    else:
        sources = kb_search(message)
        intent = classify_intent(message)

        if sources:
            knowledge_content = sources[0]["snippet"]
            reply = format_response(intent, knowledge_content, message)
        else:
            direct_answer = find_direct_topic_answer(message)
            if direct_answer:
                reply = (
                    "[DIRECT ANSWER]\n" + direct_answer + "\n\n" +
                    "[KEY NOTES / WARNINGS]\n• Always check the latest KRA guidance on the iTax portal.\n" +
                    "• This prototype does not file returns directly with KRA.\n\n" +
                    "[OPTIONAL CLARIFICATION]\nDo you want help with registration, filing, payment, or compliance?"
                )
            else:
                reply = (
                    "I can help with tax/KRA topics, but I don't have a specific answer for that. "
                    "Try asking a more specific question about PAYE, VAT, income tax, compliance, or KRA."
                )

    session.add(ChatMessage(session_id=session_id, role="assistant", content=reply))
    session.commit()

    return ChatOut(session_id=session_id, in_scope=in_scope, reply=reply, sources=sources)

