import pickle
import os
import numpy as np
import re
from collections import Counter
from ml.explanation import explain_case_classification
from ml.legal_override import legal_override_engine

# Global variables to store loaded models
case_type_model = None
case_type_vectorizer = None
case_type_encoder = None
win_prob_model = None
win_prob_vectorizer = None
duration_model = None
duration_vectorizer = None

def load_models():
    """Load all ML models on startup"""
    global case_type_model, case_type_vectorizer, case_type_encoder
    global win_prob_model, win_prob_vectorizer, duration_model, duration_vectorizer
    
    models_dir = "ml/models"
    
    # Check if models exist, if not train them
    if not os.path.exists(f"{models_dir}/case_type_model.pkl"):
        print("Models not found. Training models...")
        from ml.train_models import train_models
        train_models()
    
    try:
        # Load case type model
        with open(f"{models_dir}/case_type_model.pkl", "rb") as f:
            case_type_model = pickle.load(f)
        with open(f"{models_dir}/case_type_vectorizer.pkl", "rb") as f:
            case_type_vectorizer = pickle.load(f)
        with open(f"{models_dir}/case_type_encoder.pkl", "rb") as f:
            case_type_encoder = pickle.load(f)
        
        # Load win probability model
        with open(f"{models_dir}/win_prob_model.pkl", "rb") as f:
            win_prob_model = pickle.load(f)
        with open(f"{models_dir}/win_prob_vectorizer.pkl", "rb") as f:
            win_prob_vectorizer = pickle.load(f)
        
        # Load duration model
        with open(f"{models_dir}/duration_model.pkl", "rb") as f:
            duration_model = pickle.load(f)
        with open(f"{models_dir}/duration_vectorizer.pkl", "rb") as f:
            duration_vectorizer = pickle.load(f)
        
        print("All models loaded successfully!")
        
    except Exception as e:
        print(f"Error loading models: {e}")
        # Fallback: train models if loading fails
        from ml.train_models import train_models
        train_models()
        load_models()  # Recursive call to load after training

def is_valid_text(description: str) -> bool:
    """
    Check if the input text is meaningful and has enough content for prediction
    
    Args:
        description (str): Input text to validate
    
    Returns:
        bool: True if text is valid for prediction, False otherwise
    """
    # Handle empty or very short text
    if not description or len(description.strip()) < 3:
        return False
    
    # Clean the text: remove non-alphabetic characters and convert to lowercase
    clean_text = re.sub(r'[^a-zA-Z\s]', ' ', description.lower())
    
    # Split into words and filter out empty strings
    words = [word for word in clean_text.split() if len(word) > 1]
    
    # Must have at least 3 meaningful words for valid legal text (relaxed threshold)
    if len(words) < 2:
        return False
    
    # Check if the text is mostly repetitive (gibberish detection)
    word_counts = Counter(words)
    most_common_count = word_counts.most_common(1)[0][1] if word_counts else 0
    
    # If the most common word appears more than 50% of the time, it's likely gibberish (relaxed)
    if len(words) >= 4 and most_common_count > len(words) * 0.5:
        return False
    
    # Check for random letter sequences (like "asdfgh", "qwerty", etc.)
    # Only check for obvious gibberish patterns, not normal English words
    gibberish_patterns = [
        r'(.)\1{4,}',  # Repeated character patterns (aaaaa, bbbbb, etc.)
        r'qwerty|asdf|zxcv|hjkl|uiop',  # Common keyboard patterns
        r'^[a-z]{1,2}$',  # Single or double letters only
    ]
    
    for pattern in gibberish_patterns:
        if re.search(pattern, clean_text):
            return False
    
    # Check for common English stop words to ensure it's meaningful text
    common_words = set(['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'my', 'i', 'me', 'was', 'is', 'am', 'are', 'have', 'has', 'had', 'will', 'would', 'could', 'should', 'this', 'that', 'they', 'we', 'you', 'he', 'she', 'it'])
    has_common_words = any(word in common_words for word in words)
    
    # Legal terms that indicate legitimate legal text
    legal_terms = set(['driver', 'killed', 'drunk', 'accident', 'assault', 'criminal', 'civil', 'lawyer', 'court', 'case', 'law', 'legal', 'pedestrian', 'vehicle', 'injury', 'damages', 'contract', 'breach', 'sue', 'lawsuit', 'plaintiff', 'defendant', 'judge', 'trial', 'settlement', 'compensation', 'liability', 'negligence', 'property', 'divorce', 'custody', 'child', 'spouse', 'marriage', 'employer', 'employee', 'fired', 'wrongful', 'termination', 'discrimination', 'harassment', 'theft', 'fraud', 'charges', 'guilty', 'innocent', 'sentence', 'prison', 'bail', 'arrest', 'police'])
    has_legal_terms = any(word in legal_terms for word in words)
    
    # More flexible validation - accept if has meaningful content
    # Check for emotional/personal terms that might be in legal cases
    personal_terms = set(['sister', 'brother', 'mother', 'father', 'family', 'girlfriend', 'boyfriend', 'wife', 'husband', 'died', 'death', 'depressed', 'depression', 'mental', 'emotional', 'hurt', 'pain', 'suffering', 'lost', 'broke', 'broken', 'left', 'abandoned'])
    has_personal_terms = any(word in personal_terms for word in words)
    
    # Accept if has common words OR legal terms OR personal terms (more flexible)
    if not has_common_words and not has_legal_terms and not has_personal_terms:
        return False
    
    # Check text coherence - calculate vowel/consonant ratio
    vowel_count = sum(1 for char in clean_text if char in 'aeiou')
    consonant_count = sum(1 for char in clean_text if char.isalpha() and char not in 'aeiou')
    
    if consonant_count > 0:
        vowel_ratio = vowel_count / consonant_count
        # Normal English text has vowel ratio between 0.25 and 0.6
        if vowel_ratio < 0.15 or vowel_ratio > 0.8:
            return False
    
    return True

def classify_by_keywords(description: str) -> str:
    """
    Fallback classification based on keywords when ML model is unreliable
    
    Args:
        description (str): Case description
    
    Returns:
        str: Predicted case type based on keywords
    """
    description_lower = description.lower()
    
    # Define keywords for each case type
    family_keywords = ['divorce', 'custody', 'child', 'marriage', 'spouse', 'alimony', 'adoption', 'domestic', 'family', 'parent', 'visitation', 'support']
    criminal_keywords = ['theft', 'assault', 'charges', 'arrest', 'police', 'crime', 'criminal', 'battery', 'fraud', 'robbery', 'murder', 'drugs', 'dui', 'drunk', 'driving']
    corporate_keywords = ['job', 'employer', 'employment', 'workplace', 'business', 'company', 'contract', 'corporate', 'employee', 'fired', 'discrimination', 'harassment', 'wage', 'salary']
    civil_keywords = ['accident', 'damage', 'property', 'injury', 'negligence', 'liability', 'compensation', 'personal injury', 'medical malpractice', 'defamation']
    
    # Count keyword matches
    family_score = sum(1 for keyword in family_keywords if keyword in description_lower)
    criminal_score = sum(1 for keyword in criminal_keywords if keyword in description_lower)
    corporate_score = sum(1 for keyword in corporate_keywords if keyword in description_lower)
    civil_score = sum(1 for keyword in civil_keywords if keyword in description_lower)
    
    # Return the category with highest score
    scores = {
        'Family': family_score,
        'Criminal': criminal_score,
        'Corporate': corporate_score,
        'Civil': civil_score
    }
    
    max_score = max(scores.values())
    if max_score > 0:
        return max(scores, key=scores.get)
    
    # If no keywords match, return Unknown
    return 'Unknown'

def predict_case(description: str) -> dict:
    """
    Predict case type, win probability, duration, and explanation for a given description
    
    Args:
        description (str): Case description text
    
    Returns:
        dict: Contains predicted_case_type, predicted_win_probability, predicted_duration_months, classification_reason
    """
    global case_type_model, case_type_vectorizer, case_type_encoder
    global win_prob_model, win_prob_vectorizer, duration_model, duration_vectorizer
    
    # Load models if not already loaded
    if case_type_model is None:
        load_models()
    
    # First, validate if the text is meaningful enough for ML prediction
    if not is_valid_text(description):
        print(f"Invalid text detected: '{description[:50]}...' - returning Unknown case type")
        classification_reason = explain_case_classification(description, "Unknown")
        return {
            "predicted_case_type": "Unknown",
            "predicted_win_probability": 0.0,
            "predicted_duration_months": 0,
            "classification_reason": classification_reason
        }
    
    try:
        # Get ML prediction with probabilities
        case_type_features = case_type_vectorizer.transform([description])
        case_type_pred = case_type_model.predict(case_type_features)[0]
        case_type_proba = case_type_model.predict_proba(case_type_features)[0]
        
        # Get the raw ML prediction
        ml_predicted_case_type = case_type_encoder.inverse_transform([case_type_pred])[0]
        
        # Get probability distribution for all classes
        ml_probabilities = {}
        for i, prob in enumerate(case_type_proba):
            class_name = case_type_encoder.inverse_transform([i])[0]
            ml_probabilities[class_name] = float(prob)
        
        print(f"ML prediction: {ml_predicted_case_type} (confidence: {ml_probabilities[ml_predicted_case_type]:.3f})")
        
        # Apply legal override system
        legal_result = legal_override_engine.apply_legal_override(
            description, ml_predicted_case_type, ml_probabilities
        )
        
        # Use final case type from legal override system
        predicted_case_type = legal_result["final_case_type"]
        
        print(f"Final prediction after legal override: {predicted_case_type}")
        if legal_result["override_applied"]:
            print(f"Legal override applied: {legal_result['decision_reason']}")
        
        # Predict win probability
        win_prob_features = win_prob_vectorizer.transform([description])
        predicted_win_prob = win_prob_model.predict(win_prob_features)[0]
        
        # Ensure probability is between 0 and 1, with more conservative estimates
        predicted_win_prob = max(0.1, min(0.9, predicted_win_prob))
        
        # Adjust win probability based on case type and text quality
        text_confidence = min(1.0, len(description.split()) / 20.0)  # More words = higher confidence
        predicted_win_prob = predicted_win_prob * (0.7 + 0.3 * text_confidence)  # Scale down for short descriptions
        
        # Predict duration
        duration_features = duration_vectorizer.transform([description])
        predicted_duration = duration_model.predict(duration_features)[0]
        
        # Ensure duration is positive and reasonable, with case-type specific adjustments
        predicted_duration = max(1, min(36, int(round(predicted_duration))))
        
        # Adjust duration based on case type
        case_type_duration_multipliers = {
            'Criminal': 0.8,    # Usually faster
            'Family': 1.2,      # Often longer
            'Civil': 1.0,       # Average
            'Corporate': 0.9    # Business efficiency
        }
        
        if predicted_case_type in case_type_duration_multipliers:
            predicted_duration = int(predicted_duration * case_type_duration_multipliers[predicted_case_type])
            predicted_duration = max(1, min(36, predicted_duration))
        
        print(f"Prediction for '{description[:50]}...': Type={predicted_case_type}, Win={predicted_win_prob:.3f}, Duration={predicted_duration}")
        
        # Generate explanation for the classification (legacy format for UI compatibility)
        classification_reason = explain_case_classification(description, predicted_case_type)
        
        # Prepare comprehensive result with legal override information
        result = {
            "predicted_case_type": predicted_case_type,
            "predicted_win_probability": float(predicted_win_prob),
            "predicted_duration_months": int(predicted_duration),
            "classification_reason": classification_reason,
            # New fields for legal transparency
            "ml_predicted_type": legal_result["ml_predicted_type"],
            "override_applied": legal_result["override_applied"],
            "decision_reason": legal_result["decision_reason"],
            "legal_justification": legal_result["legal_justification"],
            "confidence_score": legal_result["confidence_score"]
        }
        
        return result
        
    except Exception as e:
        print(f"Error in prediction: {e}")
        # Enhanced fallback based on keywords if available
        keyword_fallback = classify_by_keywords(description)
        if keyword_fallback != 'Unknown':
            print(f"Using keyword fallback: {keyword_fallback}")
            classification_reason = explain_case_classification(description, keyword_fallback)
            return {
                "predicted_case_type": keyword_fallback,
                "predicted_win_probability": 0.5,
                "predicted_duration_months": 6,
                "classification_reason": classification_reason
            }
        else:
            print("Using generic fallback")
            classification_reason = explain_case_classification(description, "Unknown")
            return {
                "predicted_case_type": "Unknown",
                "predicted_win_probability": 0.0,
                "predicted_duration_months": 0,
                "classification_reason": classification_reason
            }

# Load models on import
load_models()