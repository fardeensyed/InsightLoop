from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from core.database import get_db
from core.dependencies import get_current_seller, get_current_user
from models.models import Product, User
from models.schemas import ProductCreate, ProductOut, ProductUpdate

router = APIRouter(prefix="/api/v1/products", tags=["Products"])


# ✅ Create Product (Seller only)
@router.post("", response_model=ProductOut)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        product = Product(
            name=data.name,
            description=data.description,
            category=data.category,
            seller_id=current_user.id
        )
        db.add(product)
        db.commit()
        db.refresh(product)
        return product
    except Exception as e:
        print("ERROR:", e)
        raise HTTPException(status_code=500, detail=str(e))


# ✅ Get Seller's Own Products
@router.get("", response_model=List[ProductOut])
def get_my_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_seller)
):
    return db.query(Product).filter(Product.seller_id == current_user.id).all()


# ✅ Get All Products — PUBLIC (must be before /{product_id})
@router.get("/all", response_model=List[ProductOut])
def get_all_products(db: Session = Depends(get_db)):
    return db.query(Product).all()


# ✅ Get Single Product by ID — PUBLIC
@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


# ✅ Update Product (Seller only)
@router.put("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int,
    product_update: ProductUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_seller)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.seller_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    for key, value in product_update.dict(exclude_unset=True).items():
        setattr(product, key, value)
    db.commit()
    db.refresh(product)
    return product


# ✅ Delete Product (Seller only)
@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_seller)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.seller_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete(product)
    db.commit()
    return {"message": "Product deleted successfully"}