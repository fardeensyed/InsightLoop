# ml/analyzer.py

import logging
from ml.sentiment import analyze_sentiment
from ml.keywords import extract_keywords

# Configure basic logging (you can later centralize this)
logging.basicConfig(level=logging.INFO)


def analyze_feedback(text: str) -> dict:
    """
    Runs full analysis on feedback text.

    Returns:
        {
            sentiment_label: str | None,
            sentiment_score: float | None,
            keywords: str | None
        }

    Safe to call — will NOT crash even if ML fails.
    """

    # 🔒 Handle empty or invalid input
    if not text or not text.strip():
        logging.warning("[ML Warning] Empty feedback received")
        return {
            "sentiment_label": None,
            "sentiment_score": None,
            "keywords": None
        }

    try:
        # 🔹 Sentiment
        sentiment = analyze_sentiment(text)

        # 🔹 Keywords
        keywords = extract_keywords(text)

        return {
            "sentiment_label": sentiment.get("sentiment_label"),
            "sentiment_score": sentiment.get("sentiment_score"),
            "keywords": keywords
        }

    except Exception as e:
        # ⚠️ Log error instead of crashing system
        logging.warning(f"[ML Warning] analyze_feedback failed: {e}")

        return {
            "sentiment_label": None,
            "sentiment_score": None,
            "keywords": None
        }