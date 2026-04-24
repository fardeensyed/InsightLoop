# ml/keywords.py
from keybert import KeyBERT

# Initialize once — this loads the model into memory on startup
# Takes ~10 seconds first time, instant after that
_kw_model = None

def get_model():
    global _kw_model
    if _kw_model is None:
        _kw_model = KeyBERT()
    return _kw_model

def extract_keywords(text: str, top_n: int = 3) -> str:
    try:
        model = get_model()
        keywords = model.extract_keywords(
            text,
            keyphrase_ngram_range=(1, 2),
            stop_words="english",
            top_n=top_n
        )
        return ", ".join([kw[0] for kw in keywords])
    except Exception:
        return ""