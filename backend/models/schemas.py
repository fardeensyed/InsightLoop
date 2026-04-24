from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, List
from enum import Enum
from datetime import datetime


# =========================
# ENUMS
# =========================
class RoleEnum(str, Enum):
    seller = "seller"
    customer = "customer"


# =========================
# AUTH SCHEMAS
# =========================
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: RoleEnum
    business_name: Optional[str] = None


class UserLogin(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    role: str

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# =========================
# PRODUCT SCHEMAS
# =========================
class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    category: Optional[str] = None


class ProductOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    category: Optional[str]
    seller_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None


# =========================
# FEEDBACK SCHEMAS
# =========================
class FeedbackCreate(BaseModel):
    product_id: int
    rating: int
    review_text: str


class FeedbackOut(BaseModel):
    id: int
    product_id: int
    customer_id: int
    rating: int
    review_text: str
    sentiment_label: Optional[str]
    sentiment_score: Optional[float]
    keywords: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# =========================
# INSIGHTS SCHEMAS (WEEK 4)
# =========================

class SentimentBreakdown(BaseModel):
    positive: int
    neutral: int
    negative: int


class ProductInsightOut(BaseModel):
    product_id: int
    product_name: str
    total_feedback: int
    average_rating: float
    sentiment_breakdown: SentimentBreakdown
    top_keywords: List[str]
    rating_distribution: Dict[str, int]


class ProductSummary(BaseModel):
    product_id: int
    product_name: str
    feedback_count: int
    average_rating: float
    dominant_sentiment: str


class SellerOverviewOut(BaseModel):
    total_products: int
    total_feedback_received: int
    overall_average_rating: float
    overall_sentiment: SentimentBreakdown
    products_summary: List[ProductSummary]


class RecentFeedbackItem(BaseModel):
    id: int
    rating: int
    review_text: str
    sentiment_label: Optional[str]
    sentiment_score: Optional[float]
    keywords: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class RecentFeedbackOut(BaseModel):
    product_id: int
    feedbacks: List[RecentFeedbackItem]