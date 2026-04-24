from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from collections import Counter
from typing import List

from core.database import get_db
from core.dependencies import get_current_seller
from models.models import Product, Feedback, User
from models.schemas import (
    ProductInsightOut,
    SellerOverviewOut,
    ProductSummary,
    SentimentBreakdown,
    RecentFeedbackOut,
    RecentFeedbackItem
)

router = APIRouter(prefix="/api/v1/insights", tags=["Insights"])


# 🔥 ENDPOINT 1 — Product Insights
@router.get("/product/{product_id}", response_model=ProductInsightOut)
def get_product_insights(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_seller)
):
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if product.seller_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    feedbacks = db.query(Feedback).filter(Feedback.product_id == product_id).all()

    total_feedback = len(feedbacks)

    # ✅ Average rating
    avg_rating = round(
        sum(f.rating for f in feedbacks) / total_feedback, 2
    ) if total_feedback > 0 else 0

    # ✅ Sentiment breakdown
    sentiment_counter = Counter(f.sentiment_label for f in feedbacks if f.sentiment_label)

    sentiment_breakdown = {
        "positive": sentiment_counter.get("positive", 0),
        "neutral": sentiment_counter.get("neutral", 0),
        "negative": sentiment_counter.get("negative", 0)
    }

    # ✅ Keywords aggregation
    all_keywords = []
    for f in feedbacks:
        if f.keywords:
            words = [w.strip() for w in f.keywords.split(",")]
            all_keywords.extend(words)

    keyword_counts = Counter(all_keywords)
    top_keywords = [kw for kw, _ in keyword_counts.most_common(5)]

    # ✅ Rating distribution
    rating_dist = {str(i): 0 for i in range(1, 6)}
    for f in feedbacks:
        rating_dist[str(f.rating)] += 1

    return {
        "product_id": product.id,
        "product_name": product.name,
        "total_feedback": total_feedback,
        "average_rating": avg_rating,
        "sentiment_breakdown": sentiment_breakdown,
        "top_keywords": top_keywords,
        "rating_distribution": rating_dist
    }


# 🔥 ENDPOINT 2 — Seller Overview
@router.get("/seller/overview", response_model=SellerOverviewOut)
def get_seller_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_seller)
):
    products = db.query(Product).filter(Product.seller_id == current_user.id).all()

    total_products = len(products)

    all_feedbacks = []
    product_summaries = []

    for product in products:
        feedbacks = db.query(Feedback).filter(Feedback.product_id == product.id).all()
        all_feedbacks.extend(feedbacks)

        count = len(feedbacks)

        avg_rating = round(
            sum(f.rating for f in feedbacks) / count, 2
        ) if count > 0 else 0

        sentiment_counter = Counter(f.sentiment_label for f in feedbacks if f.sentiment_label)

        dominant_sentiment = None
        if sentiment_counter:
            dominant_sentiment = sentiment_counter.most_common(1)[0][0]
        else:
            dominant_sentiment = "neutral"

        product_summaries.append({
            "product_id": product.id,
            "product_name": product.name,
            "feedback_count": count,
            "average_rating": avg_rating,
            "dominant_sentiment": dominant_sentiment
        })

    total_feedback_received = len(all_feedbacks)

    overall_avg = round(
        sum(f.rating for f in all_feedbacks) / total_feedback_received, 2
    ) if total_feedback_received > 0 else 0

    overall_sentiment_counter = Counter(
        f.sentiment_label for f in all_feedbacks if f.sentiment_label
    )

    overall_sentiment = {
        "positive": overall_sentiment_counter.get("positive", 0),
        "neutral": overall_sentiment_counter.get("neutral", 0),
        "negative": overall_sentiment_counter.get("negative", 0)
    }

    return {
        "total_products": total_products,
        "total_feedback_received": total_feedback_received,
        "overall_average_rating": overall_avg,
        "overall_sentiment": overall_sentiment,
        "products_summary": product_summaries
    }


# 🔥 ENDPOINT 3 — Recent Feedback
@router.get("/product/{product_id}/recent", response_model=RecentFeedbackOut)
def get_recent_feedback(
    product_id: int,
    limit: int = Query(10, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_seller)
):
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if product.seller_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    feedbacks = (
        db.query(Feedback)
        .filter(Feedback.product_id == product_id)
        .order_by(Feedback.created_at.desc())
        .limit(limit)
        .all()
    )

    return {
        "product_id": product_id,
        "feedbacks": feedbacks
    }