"""
Legal Rule Override Layer for Case Classification

Pure ML models may misclassify legally complex cases.
A rule-based legal override ensures legally correct outcomes.

This hybrid approach combines ML predictions with legal domain knowledge
to guarantee accurate case classification for legally sensitive scenarios.

Academic Justification:
- Hit-and-run incidents are criminal offenses regardless of text phrasing
- Negligent behavior resulting in harm has criminal implications
- Legal accuracy is paramount over statistical prediction confidence
"""

import re
from typing import Dict, List, Tuple, Optional

class LegalOverrideEngine:
    """
    Legal rule-based override system for case classification.
    Ensures legally correct outcomes by applying domain-specific rules.
    """
    
    def __init__(self):
        self.criminal_override_rules = self._initialize_criminal_rules()
        self.civil_enhancement_rules = self._initialize_civil_rules()
        self.family_override_rules = self._initialize_family_rules()
        self.corporate_override_rules = self._initialize_corporate_rules()
    
    def _initialize_criminal_rules(self) -> Dict[str, Dict]:
        """Initialize criminal law override rules"""
        return {
            "hit_and_run": {
                "patterns": [
                    r"accident.*ran away",
                    r"accident.*fled",
                    r"accident.*escaped",
                    r"hit.*run",
                    r"hit.*ran",
                    r"fled.*scene",
                    r"ran.*after.*accident",
                    r"left.*scene.*accident",
                    r"drove away.*accident",
                    r"escaped.*after.*accident"
                ],
                "reason": "Hit-and-run behavior detected - criminal offense under motor vehicle laws"
            },
            "death_serious_harm": {
                "patterns": [
                    r"\b(died|death|killed|fatal|dead)\b",
                    r"serious.*injur",
                    r"grievous.*hurt",
                    r"life.*threatening",
                    r"critical.*condition"
                ],
                "reason": "Death or serious harm involved - potential criminal liability"
            },
            "alcohol_recklessness": {
                "patterns": [
                    r"\b(drunk|drinking).*driv",
                    r"under.*influence",
                    r"intoxicated.*driv",
                    r"rash.*driv",
                    r"reckless.*driv",
                    r"negligent.*driv",
                    r"dui|dwi"
                ],
                "reason": "Alcohol/reckless driving detected - criminal traffic offense"
            },
            "violence_assault": {
                "patterns": [
                    r"\b(assault|assaulted|attack|attacked|beat|beating|hit|hitting)\b",
                    r"\b(threat|threaten|threatened|threatening)\b",
                    r"\b(harassment|harass|harassed|harassing)\b",
                    r"\b(abuse|abused|abusing)\b",
                    r"physical.*violence",
                    r"bodily.*harm",
                    r"criminal.*intimidation",
                    r"violence.*against",
                    r"physically.*attacked"
                ],
                "reason": "Violence or assault detected - criminal offense"
            },
            "theft_fraud": {
                "patterns": [
                    r"\b(theft|steal|stolen|rob)\b",
                    r"\b(fraud|cheat|deceive)\b",
                    r"\b(embezzl|misappropriat)\b",
                    r"\b(burgl|break.*in)\b",
                    r"criminal.*breach.*trust"
                ],
                "reason": "Theft or fraud detected - criminal offense"
            },
            "drug_offenses": {
                "patterns": [
                    r"\b(drugs|narcotic|cocaine|heroin|marijuana)\b",
                    r"drug.*dealing",
                    r"substance.*abuse",
                    r"illegal.*substance"
                ],
                "reason": "Drug-related offense detected - criminal matter"
            }
        }
    
    def _initialize_civil_rules(self) -> Dict[str, Dict]:
        """Initialize civil law enhancement rules (when no criminal override applies)"""
        return {
            "property_damage": {
                "patterns": [
                    r"property.*damage",
                    r"vehicle.*damage",
                    r"minor.*accident.*damage",
                    r"insurance.*claim",
                    r"compensation.*damage"
                ],
                "reason": "Property damage without criminal elements - civil matter"
            },
            "contract_breach": {
                "patterns": [
                    r"contract.*breach",
                    r"agreement.*violat",
                    r"breach.*terms",
                    r"contractual.*dispute"
                ],
                "reason": "Contract breach - civil law matter"
            },
            "negligence_civil": {
                "patterns": [
                    r"medical.*negligence",
                    r"professional.*negligence",
                    r"duty.*care.*breach"
                ],
                "reason": "Professional negligence - civil liability"
            }
        }
    
    def _initialize_family_rules(self) -> Dict[str, Dict]:
        """Initialize family law override rules"""
        return {
            "domestic_violence": {
                "patterns": [
                    r"domestic.*violence",
                    r"wife.*beat",
                    r"husband.*assault",
                    r"marital.*abuse"
                ],
                "reason": "Domestic violence detected - criminal matter with family implications"
            }
        }
    
    def _initialize_corporate_rules(self) -> Dict[str, Dict]:
        """Initialize corporate law override rules"""
        return {
            "workplace_harassment": {
                "patterns": [
                    r"workplace.*harassment",
                    r"sexual.*harassment.*work",
                    r"employer.*harassment"
                ],
                "reason": "Workplace harassment - potential criminal and employment law matter"
            }
        }
    
    def apply_legal_override(self, description: str, ml_prediction: str, ml_probabilities: Dict[str, float]) -> Dict:
        """
        Apply legal rule override to ML prediction
        
        Args:
            description (str): Case description text
            ml_prediction (str): Original ML prediction
            ml_probabilities (Dict): ML confidence scores
            
        Returns:
            Dict: Contains final classification with override information
        """
        description_lower = description.lower()
        
        # Check for criminal law overrides first (highest priority)
        criminal_override = self._check_criminal_overrides(description_lower)
        if criminal_override:
            return {
                "final_case_type": "Criminal",
                "ml_predicted_type": ml_prediction,
                "override_applied": True,
                "decision_reason": criminal_override["reasons"],
                "confidence_score": 0.95,  # High confidence for rule-based decisions
                "legal_justification": "Legal override applied - criminal law takes precedence"
            }
        
        # Check for family law with criminal implications
        family_criminal_override = self._check_family_criminal_overrides(description_lower)
        if family_criminal_override:
            return {
                "final_case_type": "Criminal",
                "ml_predicted_type": ml_prediction,
                "override_applied": True,
                "decision_reason": family_criminal_override["reasons"],
                "confidence_score": 0.90,
                "legal_justification": "Domestic violence detected - criminal law applies"
            }
        
        # Check for corporate matters with criminal implications
        corporate_criminal_override = self._check_corporate_criminal_overrides(description_lower)
        if corporate_criminal_override:
            return {
                "final_case_type": "Criminal",
                "ml_predicted_type": ml_prediction,
                "override_applied": True,
                "decision_reason": corporate_criminal_override["reasons"],
                "confidence_score": 0.85,
                "legal_justification": "Criminal elements in workplace matter"
            }
        
        # If no overrides, validate ML prediction or enhance it
        enhanced_result = self._validate_and_enhance_ml_prediction(
            description_lower, ml_prediction, ml_probabilities
        )
        
        return {
            "final_case_type": enhanced_result["case_type"],
            "ml_predicted_type": ml_prediction,
            "override_applied": enhanced_result.get("enhanced", False),
            "decision_reason": enhanced_result["reasons"],
            "confidence_score": enhanced_result["confidence"],
            "legal_justification": "ML prediction validated by legal rules"
        }
    
    def _check_criminal_overrides(self, description_lower: str) -> Optional[Dict]:
        """Check if criminal law overrides apply"""
        detected_violations = []
        
        for violation_type, rule_data in self.criminal_override_rules.items():
            for pattern in rule_data["patterns"]:
                if re.search(pattern, description_lower):
                    detected_violations.append(rule_data["reason"])
                    break
        
        if detected_violations:
            return {
                "reasons": detected_violations
            }
        
        return None
    
    def _check_family_criminal_overrides(self, description_lower: str) -> Optional[Dict]:
        """Check for family matters with criminal implications"""
        detected_violations = []
        
        for violation_type, rule_data in self.family_override_rules.items():
            for pattern in rule_data["patterns"]:
                if re.search(pattern, description_lower):
                    detected_violations.append(rule_data["reason"])
                    break
        
        if detected_violations:
            return {
                "reasons": detected_violations
            }
        
        return None
    
    def _check_corporate_criminal_overrides(self, description_lower: str) -> Optional[Dict]:
        """Check for corporate matters with criminal implications"""
        detected_violations = []
        
        for violation_type, rule_data in self.corporate_override_rules.items():
            for pattern in rule_data["patterns"]:
                if re.search(pattern, description_lower):
                    detected_violations.append(rule_data["reason"])
                    break
        
        if detected_violations:
            return {
                "reasons": detected_violations
            }
        
        return None
    
    def _validate_and_enhance_ml_prediction(self, description_lower: str, ml_prediction: str, ml_probabilities: Dict[str, float]) -> Dict:
        """Validate and enhance ML prediction with supporting legal reasoning"""
        
        # Check if civil classification is well-supported
        if ml_prediction == "Civil":
            civil_support = []
            for rule_type, rule_data in self.civil_enhancement_rules.items():
                for pattern in rule_data["patterns"]:
                    if re.search(pattern, description_lower):
                        civil_support.append(rule_data["reason"])
                        break
            
            if civil_support:
                return {
                    "case_type": "Civil",
                    "reasons": civil_support,
                    "confidence": min(0.85, ml_probabilities.get("Civil", 0.5) + 0.2),
                    "enhanced": True
                }
        
        # For other predictions, return ML result with legal validation
        generic_reasons = {
            "Criminal": ["Criminal law violations may apply based on case description"],
            "Civil": ["Civil law remedies appear most appropriate"],
            "Family": ["Family law jurisdiction applies to domestic matters"],
            "Corporate": ["Employment and corporate law principles apply"]
        }
        
        return {
            "case_type": ml_prediction,
            "reasons": generic_reasons.get(ml_prediction, ["Case classification based on ML analysis"]),
            "confidence": ml_probabilities.get(ml_prediction, 0.5),
            "enhanced": False
        }

# Initialize global instance
legal_override_engine = LegalOverrideEngine()