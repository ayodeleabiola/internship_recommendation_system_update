import re
import nltk
from typing import List

class TextProcessor:
    @staticmethod
    def clean_text(text: str) -> str:
        text = re.sub(r'[^a-zA-Z\s]', '', text)
        text = text.lower().strip()
        return text
    
    @staticmethod
    def extract_keywords(text: str) -> List[str]:
        words = text.split()
        stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for'}
        keywords = [w for w in words if w not in stop_words]
        return keywords