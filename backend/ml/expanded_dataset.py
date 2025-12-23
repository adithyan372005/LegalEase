import pandas as pd
import numpy as np
import random

def generate_expanded_dataset():
    """Generate a comprehensive dataset with 800+ legal cases with improved diversity"""
    
    # Family Law Cases (150+ cases)
    family_cases = [
        # Divorce cases
        {"description": "My spouse wants a divorce and custody of our children. We need to divide our assets fairly.", "case_type": "Family", "win_probability": 0.65, "duration_months": 8},
        {"description": "Filing for divorce due to irreconcilable differences. Need help with property division and child support.", "case_type": "Family", "win_probability": 0.70, "duration_months": 9},
        {"description": "Contested divorce case with significant assets including real estate and business interests.", "case_type": "Family", "win_probability": 0.55, "duration_months": 12},
        {"description": "Uncontested divorce with mutual agreement on all terms. Simple paperwork needed.", "case_type": "Family", "win_probability": 0.95, "duration_months": 3},
        {"description": "Divorce involving domestic violence allegations and restraining order requests.", "case_type": "Family", "win_probability": 0.60, "duration_months": 10},
        
        # Child custody cases
        {"description": "Child custody battle with ex-spouse over visitation rights.", "case_type": "Family", "win_probability": 0.55, "duration_months": 9},
        {"description": "Seeking sole custody due to other parent's substance abuse issues.", "case_type": "Family", "win_probability": 0.75, "duration_months": 8},
        {"description": "Modification of existing custody agreement due to relocation for work.", "case_type": "Family", "win_probability": 0.60, "duration_months": 6},
        {"description": "Grandparents seeking visitation rights with grandchildren after parents' divorce.", "case_type": "Family", "win_probability": 0.45, "duration_months": 7},
        {"description": "Emergency custody petition due to child endangerment by other parent.", "case_type": "Family", "win_probability": 0.80, "duration_months": 4},
        
        # Child support cases
        {"description": "Ex-spouse not paying court-ordered child support. Need enforcement action.", "case_type": "Family", "win_probability": 0.85, "duration_months": 5},
        {"description": "Requesting modification of child support due to job loss and reduced income.", "case_type": "Family", "win_probability": 0.65, "duration_months": 4},
        {"description": "Seeking increased child support due to children's medical needs and rising costs.", "case_type": "Family", "win_probability": 0.70, "duration_months": 6},
        
        # Adoption cases
        {"description": "Adoption process for stepchild facing legal obstacles.", "case_type": "Family", "win_probability": 0.80, "duration_months": 6},
        {"description": "International adoption with complex visa and citizenship requirements.", "case_type": "Family", "win_probability": 0.65, "duration_months": 18},
        {"description": "Adult adoption case for inheritance and legal recognition purposes.", "case_type": "Family", "win_probability": 0.90, "duration_months": 4},
        
        # Alimony cases
        {"description": "Alimony modification request due to changed circumstances.", "case_type": "Family", "win_probability": 0.60, "duration_months": 4},
        {"description": "Seeking spousal support after 20-year marriage with significant income disparity.", "case_type": "Family", "win_probability": 0.75, "duration_months": 8},
        {"description": "Ex-spouse requesting termination of alimony due to cohabitation.", "case_type": "Family", "win_probability": 0.55, "duration_months": 6},
        
        # Domestic violence cases
        {"description": "Filing restraining order against abusive ex-partner for protection.", "case_type": "Family", "win_probability": 0.80, "duration_months": 3},
        {"description": "Domestic violence case with criminal charges and civil protection order.", "case_type": "Family", "win_probability": 0.70, "duration_months": 8},
        
        # Paternity cases
        {"description": "Establishing paternity for child support and custody rights.", "case_type": "Family", "win_probability": 0.85, "duration_months": 5},
        {"description": "Disputing paternity claim with DNA testing required.", "case_type": "Family", "win_probability": 0.60, "duration_months": 6},
        
        # Prenuptial agreement cases
        {"description": "Divorce proceedings with prenuptial agreement disputes.", "case_type": "Family", "win_probability": 0.50, "duration_months": 11},
        {"description": "Challenging validity of prenuptial agreement signed under duress.", "case_type": "Family", "win_probability": 0.40, "duration_months": 10},
        
        # Additional family cases to reach 150+
        {"description": "Child support enforcement across state lines with interstate jurisdiction issues.", "case_type": "Family", "win_probability": 0.70, "duration_months": 8},
        {"description": "Seeking emergency protection order for children due to parental kidnapping threat.", "case_type": "Family", "win_probability": 0.85, "duration_months": 2},
        {"description": "Modification of visitation schedule due to parent's work schedule change.", "case_type": "Family", "win_probability": 0.75, "duration_months": 3},
        {"description": "Divorce with complex business valuation and division of professional practice.", "case_type": "Family", "win_probability": 0.55, "duration_months": 15},
        {"description": "Contested adoption where biological parent is contesting termination of rights.", "case_type": "Family", "win_probability": 0.45, "duration_months": 12},
    ]
    
    # Add more family cases with variations
    family_templates = [
        "Divorce involving {asset_type} and {children} children with {complexity} complexity",
        "Child custody dispute over {custody_type} custody with {issue} issues",
        "Seeking {support_type} modification due to {reason}",
        "Adoption case with {complication} requiring legal intervention",
        "Domestic relations matter involving {issue} and protection orders"
    ]
    
    asset_types = ["retirement accounts", "family business", "multiple properties", "investments", "debt division"]
    children_counts = ["two", "three", "one", "four", "twin"]
    complexities = ["high", "moderate", "low", "extreme"]
    custody_types = ["joint", "sole", "shared", "supervised"]
    issues = ["relocation", "substance abuse", "mental health", "domestic violence", "interference"]
    support_types = ["alimony", "child support", "spousal maintenance"]
    reasons = ["job loss", "income increase", "remarriage", "medical needs", "cost of living changes"]
    complications = ["interstate issues", "consent problems", "documentation issues", "background check delays"]
    
    # Generate additional family cases
    for i in range(150):
        template = random.choice(family_templates)
        case_desc = template.format(
            asset_type=random.choice(asset_types),
            children=random.choice(children_counts),
            complexity=random.choice(complexities),
            custody_type=random.choice(custody_types),
            issue=random.choice(issues),
            support_type=random.choice(support_types),
            reason=random.choice(reasons),
            complication=random.choice(complications)
        )
        
        family_cases.append({
            "description": case_desc,
            "case_type": "Family",
            "win_probability": round(random.uniform(0.35, 0.85), 2),
            "duration_months": random.randint(3, 18)
        })
    
    # Civil Law Cases (150+ cases)
    civil_cases = [
        # Personal injury cases
        {"description": "I was in a car accident and the other driver was at fault. I need compensation for damages.", "case_type": "Civil", "win_probability": 0.78, "duration_months": 6},
        {"description": "Personal injury claim from slip and fall at store.", "case_type": "Civil", "win_probability": 0.65, "duration_months": 8},
        {"description": "Medical malpractice case against hospital for negligent care.", "case_type": "Civil", "win_probability": 0.45, "duration_months": 18},
        {"description": "Motorcycle accident with severe injuries caused by drunk driver.", "case_type": "Civil", "win_probability": 0.85, "duration_months": 12},
        {"description": "Workplace injury due to unsafe working conditions and inadequate safety measures.", "case_type": "Civil", "win_probability": 0.70, "duration_months": 10},
        
        # Property disputes
        {"description": "Neighbor's tree fell on my property causing damage. Need to sue for compensation.", "case_type": "Civil", "win_probability": 0.68, "duration_months": 4},
        {"description": "Boundary dispute with neighbor over property lines and fence placement.", "case_type": "Civil", "win_probability": 0.60, "duration_months": 8},
        {"description": "Landlord-tenant dispute over security deposit and property damage claims.", "case_type": "Civil", "win_probability": 0.75, "duration_months": 3},
        {"description": "Easement dispute affecting property access and utility rights.", "case_type": "Civil", "win_probability": 0.55, "duration_months": 12},
        
        # Contract disputes
        {"description": "Breach of contract by service provider who failed to complete work as agreed.", "case_type": "Civil", "win_probability": 0.70, "duration_months": 6},
        {"description": "Construction contractor did defective work and refuses to fix or refund money.", "case_type": "Civil", "win_probability": 0.65, "duration_months": 9},
        {"description": "Vendor failed to deliver goods as specified in purchase agreement.", "case_type": "Civil", "win_probability": 0.75, "duration_months": 5},
        
        # Debt collection
        {"description": "Creditor is pursuing debt collection through garnishment of wages.", "case_type": "Civil", "win_probability": 0.40, "duration_months": 4},
        {"description": "Disputing debt validity and seeking removal from credit report.", "case_type": "Civil", "win_probability": 0.60, "duration_months": 6},
        
        # Consumer protection
        {"description": "Auto dealer sold me a lemon car and refuses to honor warranty.", "case_type": "Civil", "win_probability": 0.80, "duration_months": 7},
        {"description": "Identity theft case requiring legal action against creditors.", "case_type": "Civil", "win_probability": 0.85, "duration_months": 8},
        
        # Additional civil cases
        {"description": "Defamation lawsuit for false statements published online damaging reputation.", "case_type": "Civil", "win_probability": 0.50, "duration_months": 14},
        {"description": "Noise complaint against neighbor for excessive noise violating ordinances.", "case_type": "Civil", "win_probability": 0.70, "duration_months": 4},
        {"description": "HOA dispute over architectural modifications and association rules.", "case_type": "Civil", "win_probability": 0.55, "duration_months": 8},
        {"description": "Insurance company denied valid claim and acting in bad faith.", "case_type": "Civil", "win_probability": 0.65, "duration_months": 10},
    ]
    
    # Generate additional civil cases
    civil_templates = [
        "Personal injury case involving {injury_type} with {severity} requiring {treatment}",
        "Property dispute concerning {property_issue} with {complication}",
        "Contract breach by {party} involving {contract_type} with {damages}",
        "Consumer protection case against {business_type} for {violation}",
        "Insurance dispute over {claim_type} with {denial_reason}"
    ]
    
    injury_types = ["car accident", "slip and fall", "medical malpractice", "product defect", "workplace injury"]
    severities = ["minor injuries", "serious injuries", "permanent disability", "wrongful death"]
    treatments = ["ongoing medical care", "surgery", "rehabilitation", "long-term therapy"]
    property_issues = ["boundary lines", "easement rights", "damage claims", "zoning violations"]
    complications = ["unclear documentation", "multiple parties", "insurance issues", "code violations"]
    parties = ["contractor", "vendor", "service provider", "landlord", "business partner"]
    contract_types = ["service agreement", "purchase contract", "lease agreement", "employment contract"]
    damages = ["financial losses", "property damage", "lost profits", "additional costs"]
    business_types = ["auto dealer", "retailer", "service company", "financial institution"]
    violations = ["false advertising", "unfair practices", "warranty violations", "fraud"]
    claim_types = ["property damage", "liability claim", "disability benefits", "life insurance"]
    denial_reasons = ["policy exclusions", "pre-existing conditions", "coverage disputes", "bad faith"]
    
    for i in range(170):
        template = random.choice(civil_templates)
        case_desc = template.format(
            injury_type=random.choice(injury_types),
            severity=random.choice(severities),
            treatment=random.choice(treatments),
            property_issue=random.choice(property_issues),
            complication=random.choice(complications),
            party=random.choice(parties),
            contract_type=random.choice(contract_types),
            damages=random.choice(damages),
            business_type=random.choice(business_types),
            violation=random.choice(violations),
            claim_type=random.choice(claim_types),
            denial_reason=random.choice(denial_reasons)
        )
        
        civil_cases.append({
            "description": case_desc,
            "case_type": "Civil",
            "win_probability": round(random.uniform(0.35, 0.85), 2),
            "duration_months": random.randint(3, 24)
        })
    
    # Criminal Law Cases (100+ cases)
    criminal_cases = [
        {"description": "I am being accused of theft but I am innocent. I need legal defense.", "case_type": "Criminal", "win_probability": 0.45, "duration_months": 12},
        {"description": "Charged with DUI, need legal representation.", "case_type": "Criminal", "win_probability": 0.40, "duration_months": 6},
        {"description": "Assault charges filed against me after bar fight.", "case_type": "Criminal", "win_probability": 0.35, "duration_months": 8},
        {"description": "Embezzlement charges from former employer.", "case_type": "Criminal", "win_probability": 0.30, "duration_months": 14},
        {"description": "Drug possession charges with intent to distribute.", "case_type": "Criminal", "win_probability": 0.25, "duration_months": 10},
        
        # Additional criminal cases
        {"description": "Domestic violence charges following altercation with spouse.", "case_type": "Criminal", "win_probability": 0.35, "duration_months": 9},
        {"description": "Fraud charges related to credit card and identity theft scheme.", "case_type": "Criminal", "win_probability": 0.20, "duration_months": 16},
        {"description": "Burglary charges for allegedly breaking into neighbor's home.", "case_type": "Criminal", "win_probability": 0.30, "duration_months": 11},
        {"description": "Tax evasion charges filed by IRS for unreported income.", "case_type": "Criminal", "win_probability": 0.25, "duration_months": 18},
        {"description": "Weapons charges for illegal firearm possession during traffic stop.", "case_type": "Criminal", "win_probability": 0.40, "duration_months": 8},
    ]
    
    # Generate additional criminal cases
    criminal_templates = [
        "Facing {charge_type} charges with {severity} penalties requiring {defense_strategy}",
        "Criminal case involving {crime_category} with {evidence_type} evidence",
        "Defense against {allegation} with {circumstance} circumstances",
        "Appeal of {conviction_type} conviction based on {appeal_ground}"
    ]
    
    charge_types = ["felony", "misdemeanor", "federal", "state", "juvenile"]
    severities = ["minor", "serious", "severe", "life-altering"]
    defense_strategies = ["plea negotiation", "trial defense", "motion to dismiss", "evidence suppression"]
    crime_categories = ["violent crime", "property crime", "financial crime", "drug offense", "traffic violation"]
    evidence_types = ["circumstantial", "physical", "witness testimony", "digital", "forensic"]
    allegations = ["theft", "assault", "fraud", "drug possession", "conspiracy"]
    circumstances = ["self-defense", "mistaken identity", "illegal search", "false accusation"]
    conviction_types = ["wrongful", "excessive sentence", "procedural error", "ineffective counsel"]
    appeal_grounds = ["new evidence", "legal error", "constitutional violation", "prosecutorial misconduct"]
    
    for i in range(120):
        template = random.choice(criminal_templates)
        case_desc = template.format(
            charge_type=random.choice(charge_types),
            severity=random.choice(severities),
            defense_strategy=random.choice(defense_strategies),
            crime_category=random.choice(crime_categories),
            evidence_type=random.choice(evidence_types),
            allegation=random.choice(allegations),
            circumstance=random.choice(circumstances),
            conviction_type=random.choice(conviction_types),
            appeal_ground=random.choice(appeal_grounds)
        )
        
        criminal_cases.append({
            "description": case_desc,
            "case_type": "Criminal",
            "win_probability": round(random.uniform(0.15, 0.65), 2),
            "duration_months": random.randint(6, 24)
        })
    
    # Corporate Law Cases (100+ cases)
    corporate_cases = [
        {"description": "My business partner breached our contract and owes me money.", "case_type": "Corporate", "win_probability": 0.72, "duration_months": 10},
        {"description": "Wrongfully terminated from my job, seeking compensation.", "case_type": "Corporate", "win_probability": 0.60, "duration_months": 7},
        {"description": "Contract dispute with supplier over delivery terms.", "case_type": "Corporate", "win_probability": 0.70, "duration_months": 5},
        {"description": "Intellectual property theft by competitor company.", "case_type": "Corporate", "win_probability": 0.55, "duration_months": 12},
        {"description": "Class action lawsuit against defective product manufacturer.", "case_type": "Corporate", "win_probability": 0.65, "duration_months": 24},
        
        # Additional corporate cases
        {"description": "Employment discrimination based on age and gender in workplace.", "case_type": "Corporate", "win_probability": 0.65, "duration_months": 14},
        {"description": "Breach of non-compete agreement by former employee.", "case_type": "Corporate", "win_probability": 0.70, "duration_months": 8},
        {"description": "Partnership dissolution with asset distribution disputes.", "case_type": "Corporate", "win_probability": 0.60, "duration_months": 12},
        {"description": "Securities fraud investigation by SEC regarding insider trading.", "case_type": "Corporate", "win_probability": 0.30, "duration_months": 20},
        {"description": "Merger and acquisition due diligence with regulatory approval needed.", "case_type": "Corporate", "win_probability": 0.80, "duration_months": 18},
    ]
    
    # Generate additional corporate cases
    corporate_templates = [
        "Employment law matter involving {employment_issue} with {legal_basis}",
        "Business dispute concerning {business_matter} requiring {resolution_type}",
        "Corporate transaction involving {transaction_type} with {complexity}",
        "Intellectual property case regarding {ip_type} with {enforcement_action}",
        "Regulatory compliance issue with {agency} concerning {violation_type}"
    ]
    
    employment_issues = ["wrongful termination", "discrimination", "harassment", "wage disputes", "contract violations"]
    legal_basis = ["federal law violation", "state law claims", "contract breach", "policy violations"]
    business_matters = ["partnership disputes", "contract breaches", "vendor issues", "client conflicts"]
    resolution_types = ["mediation", "arbitration", "litigation", "negotiated settlement"]
    transaction_types = ["merger", "acquisition", "joint venture", "licensing agreement", "franchise"]
    complexities = ["multi-jurisdictional", "regulatory approval", "due diligence", "valuation disputes"]
    ip_types = ["trademark", "copyright", "patent", "trade secrets", "licensing"]
    enforcement_actions = ["infringement claims", "cease and desist", "damages", "injunctive relief"]
    agencies = ["SEC", "FTC", "OSHA", "EPA", "DOL"]
    violation_types = ["safety violations", "environmental issues", "securities violations", "antitrust"]
    
    for i in range(120):
        template = random.choice(corporate_templates)
        case_desc = template.format(
            employment_issue=random.choice(employment_issues),
            legal_basis=random.choice(legal_basis),
            business_matter=random.choice(business_matters),
            resolution_type=random.choice(resolution_types),
            transaction_type=random.choice(transaction_types),
            complexity=random.choice(complexities),
            ip_type=random.choice(ip_types),
            enforcement_action=random.choice(enforcement_actions),
            agency=random.choice(agencies),
            violation_type=random.choice(violation_types)
        )
        
        corporate_cases.append({
            "description": case_desc,
            "case_type": "Corporate",
            "win_probability": round(random.uniform(0.35, 0.85), 2),
            "duration_months": random.randint(4, 30)
        })
    
    # Combine all cases
    all_cases = family_cases + civil_cases + criminal_cases + corporate_cases
    
    # Shuffle the dataset
    random.shuffle(all_cases)
    
    print(f"Generated dataset with {len(all_cases)} cases:")
    print(f"- Family: {len(family_cases)} cases")
    print(f"- Civil: {len(civil_cases)} cases")
    print(f"- Criminal: {len(criminal_cases)} cases")
    print(f"- Corporate: {len(corporate_cases)} cases")
    
    return all_cases

if __name__ == "__main__":
    dataset = generate_expanded_dataset()
    df = pd.DataFrame(dataset)
    print(f"\nDataset shape: {df.shape}")
    print("\nCase type distribution:")
    print(df['case_type'].value_counts())