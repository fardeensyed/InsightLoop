from fastapi import APIRouter, Depends, HTTPException 
from sqlalchemy.orm import Session
from typing import List

from core.database import get_db
from core.dependencies import get_current_customer, get_current_seller
from models.models import Feedback, Product, User
from models.schemas import FeedbackCreate, FeedbackOut
from ml.analyzer import analyze_feedback

router = APIRouter(prefix="/api/v1/feedback", tags=["Feedback"])


# ✅ Customer submits feedback
@router.post("", response_model=FeedbackOut)
def create_feedback(
    feedback: FeedbackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    product = db.query(Product).filter(Product.id == feedback.product_id).first()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # 🔥 AI ANALYSIS
    analysis = analyze_feedback(feedback.review_text)

    new_feedback = Feedback(
        product_id=feedback.product_id,
        customer_id=current_user.id,
        rating=feedback.rating,
        review_text=feedback.review_text,  # ✅ FIXED HERE

        # 🔥 AI fields
        sentiment_label=analysis["sentiment_label"],
        sentiment_score=analysis["sentiment_score"],
        keywords=analysis["keywords"]
    )

    db.add(new_feedback)
    db.commit()
    db.refresh(new_feedback)

    return new_feedback


# ✅ Seller views feedback for their product
@router.get("/{product_id}", response_model=List[FeedbackOut])
def get_product_feedback(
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
    return feedbacks


# ✅ Customer views their own feedback
@router.get("/my", response_model=List[FeedbackOut])
def get_my_feedback(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    feedbacks = db.query(Feedback).filter(Feedback.customer_id == current_user.id).all()
    return feedbacks