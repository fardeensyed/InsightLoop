# InsightLoop — B2B Feedback Analysis Platform 

## 📌 Overview

InsightLoop is a full-stack SaaS application that allows businesses (sellers) to collect, analyze, and visualize customer feedback using AI.

### 🔥 Features

* JWT Authentication (Seller & Customer)
* Product Management
* Customer Feedback System
* AI-based Sentiment Analysis (VADER)
* Keyword Extraction (KeyBERT)
* Insights Dashboard (Analytics)
* Modern React Frontend

---

## 🛠️ Tech Stack

### Backend

* FastAPI
* PostgreSQL
* SQLAlchemy 2.0
* Pydantic v2

### Frontend

* React (Vite)
* Tailwind CSS
* Axios
* Recharts

### ML

* VADER Sentiment Analysis
* KeyBERT (Keyword Extraction)

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the Repository

```bash
git clone <your-repo-link>
cd InsightLoop
```

---

## 🧠 Backend Setup

### 2️⃣ Navigate to backend

```bash
cd backend
```

### 3️⃣ Create virtual environment

```bash
python -m venv venv
```

### 4️⃣ Activate environment

**Windows:**

```bash
venv\Scripts\activate
```

---

### 5️⃣ Install dependencies

```bash
pip install -r requirements.txt
```

---

### 6️⃣ Configure environment variables

Create `.env` file:

```env
DATABASE_URL=postgresql://postgres:password@localhost/feedbackdb
SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

---

### 7️⃣ Setup Database

Open PostgreSQL (pgAdmin):

```sql
CREATE DATABASE feedbackdb;
```

---

### 8️⃣ Run Backend

```bash
uvicorn main:app --reload
```

Backend runs at:
👉 http://127.0.0.1:8000

Swagger Docs:
👉 http://127.0.0.1:8000/docs

---

## 💻 Frontend Setup

### 9️⃣ Navigate to frontend

```bash
cd ../frontend
```

### 🔟 Install dependencies

```bash
npm install
```

---

### 1️⃣1️⃣ Run frontend

```bash
npm run dev
```

Frontend runs at:
👉 http://localhost:5173

---

## 🧪 Testing Flow

1. Register as Seller
2. Add Products
3. Register as Customer
4. Submit Feedback
5. View Insights Dashboard

---

## 📊 API Endpoints

* Auth → `/api/v1/auth`
* Products → `/api/v1/products`
* Feedback → `/api/v1/feedback`
* Insights → `/api/v1/insights`

---

## 🚀 Future Improvements

* Image Upload (Cloud Storage)
* Advanced ML Models
* Real-time Analytics
* Deployment (Docker + AWS)

---

