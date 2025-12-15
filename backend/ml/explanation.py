"""
Rule-based explanation layer for case classifications
Provides human-readable explanations for why a case was classified into a specific legal category
"""

import re
from typing import Dict, List

def explain_case_classification(description: str, predicted_case_type: str) -> Dict[str, List[str]]:
    """
    Generate rule-based explanations for case classification
    
    Args:
        description (str): Case description text
        predicted_case_type (str): The predicted case type
    
    Returns:
        Dict with 'primary' and 'secondary' explanation lists
    """
    description_lower = description.lower()
    
    # Define keyword groups with explanations
    keyword_explanations = {
        'Criminal': {
            'death': "Death occurred in the incident",
            'killed': "Death caused by actions described",
            'died': "Fatal incident reported",
            'drunk': "Alcohol consumption involved",
            'drinking': "Alcohol consumption involved", 
            'assault': "Physical assault reported",
            'hit': "Physical contact/collision occurred",
            'murder': "Intentional killing alleged",
            'accident': "Accidental harm or negligence",
            'negligence': "Negligent behavior identified",
            'police': "Law enforcement involvement",
            'arrest': "Criminal charges likely",
            'theft': "Property theft occurred",
            'robbery': "Forcible taking of property",
            'fraud': "Fraudulent activity alleged",
            'drugs': "Drug-related offense",
            'dui': "Driving under influence",
            'battery': "Unlawful physical contact",
            'crime': "Criminal activity reported",
            'criminal': "Criminal law violation"
        },
        'Civil': {
            'compensation': "Monetary compensation sought",
            'damage': "Property or personal damage",
            'insurance': "Insurance claim involved",
            'property': "Property dispute or damage",
            'loss': "Financial or property loss",
            'injury': "Personal injury sustained",
            'accident': "Accidental harm occurred",
            'negligence': "Negligent conduct identified",
            'liability': "Civil liability issue",
            'medical': "Medical malpractice possible",
            'malpractice': "Professional malpractice alleged",
            'defamation': "Reputation damage claimed",
            'contract': "Contract dispute involved",
            'breach': "Breach of agreement"
        },
        'Family': {
            'divorce': "Marital dissolution sought",
            'marriage': "Marriage-related issue",
            'wife': "Spousal relationship involved",
            'husband': "Spousal relationship involved",
            'custody': "Child custody matter",
            'child': "Child-related family issue",
            'spouse': "Spousal dispute",
            'alimony': "Financial support issue",
            'adoption': "Adoption proceedings",
            'domestic': "Domestic family matter",
            'family': "Family relationship dispute",
            'parent': "Parental rights issue",
            'visitation': "Child visitation rights",
            'support': "Family financial support",
            'separation': "Marital separation"
        },
        'Corporate': {
            'company': "Business entity involved",
            'employer': "Employment relationship",
            'job': "Workplace-related issue",
            'workplace': "Work environment matter",
            'employment': "Employment law issue",
            'business': "Business operation dispute",
            'corporate': "Corporate law matter",
            'employee': "Worker rights issue",
            'fired': "Employment termination",
            'discrimination': "Workplace discrimination",
            'harassment': "Workplace harassment",
            'wage': "Wage and compensation issue",
            'salary': "Salary dispute",
            'contract': "Employment contract issue"
        }
    }
    
    # Find matching keywords for the predicted case type
    primary_reasons = []
    secondary_hints = []
    
    # Get primary reasons for the predicted case type
    if predicted_case_type in keyword_explanations:
        for keyword, explanation in keyword_explanations[predicted_case_type].items():
            if keyword in description_lower:
                primary_reasons.append(explanation)
    
    # Get secondary hints from other case types
    for case_type, keywords in keyword_explanations.items():
        if case_type != predicted_case_type:
            for keyword, explanation in keywords.items():
                if keyword in description_lower:
                    hint = f"{case_type.lower()} law implications ({explanation.lower()})"
                    if hint not in secondary_hints:
                        secondary_hints.append(hint)
    
    # If no primary reasons found, provide generic explanation
    if not primary_reasons:
        primary_reasons = generate_generic_explanation(predicted_case_type, description_lower)
    
    # Limit to most relevant explanations
    primary_reasons = primary_reasons[:3]
    secondary_hints = secondary_hints[:2]
    
    return {
        "primary": primary_reasons,
        "secondary": secondary_hints
    }

def generate_generic_explanation(case_type: str, description_lower: str) -> List[str]:
    """
    Generate generic explanations when no specific keywords are found
    """
    generic_explanations = {
        'Criminal': [
            "Legal matter involves potential criminal liability",
            "Actions described may violate criminal law",
            "Criminal prosecution is possible"
        ],
        'Civil': [
            "Dispute involves private parties seeking remedies",
            "Civil compensation or damages may be sought",
            "Matter falls under civil law jurisdiction"
        ],
        'Family': [
            "Issue involves family relationships or domestic matters",
            "Family court jurisdiction likely applies",
            "Personal family dispute requiring legal resolution"
        ],
        'Corporate': [
            "Business or employment-related legal matter",
            "Corporate law principles apply",
            "Workplace or business dispute identified"
        ],
        'Unknown': [
            "Case classification unclear from description",
            "Additional details needed for accurate classification",
            "Multiple legal areas may apply"
        ]
    }
    
    return generic_explanations.get(case_type, generic_explanations['Unknown'])