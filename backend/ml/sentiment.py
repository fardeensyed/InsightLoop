# ml/sentiment.py
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

# Initialize once at module level — not inside the function
_analyzer = SentimentIntensityAnalyzer()

def analyze_sentiment(text: str) -> dict:
    """
    Returns sentiment label and compound score for a given text.
    Label: 'positive', 'negative', or 'neutral'
    Score: float between -1.0 and 1.0
    """
    scores = _analyzer.polarity_scores(text)
    compound = scores["compound"]

    if compound >= 0.05:
        label = "positive"
    elif compound <= -0.05:
        label = "negative"
    else:
        label = "neutral"

    return {
        "sentiment_label": label,
        "sentiment_score": round(compound, 4)
    }