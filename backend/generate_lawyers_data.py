#!/usr/bin/env python3
"""
Script to generate 150-200 realistic lawyer records for the legal recommendation system.
This script creates lawyers with diverse specializations, experience levels, locations,
and case histories to provide meaningful recommendations.
"""

import random
import hashlib
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import User, LawyerCase, Base
from utils.password_handler import hash_password

# Set seed for reproducible results
random.seed(42)

def generate_lawyers_data():
    """Generate comprehensive lawyer dataset with 150-200 lawyers"""
    
    # Legal specializations matching the case types in your system
    specializations = [
        "Family Law", "Family Law", "Family Law",  # More family lawyers
        "Civil Litigation", "Civil Litigation", "Civil Litigation",  # More civil lawyers
        "Personal Injury", "Personal Injury",
        "Criminal Defense", "Criminal Defense",
        "Corporate Law", "Corporate Law",
        "Employment Law", "Employment Law",
        "Real Estate Law",
        "Contract Law",
        "Immigration Law",
        "Bankruptcy Law",
        "Tax Law",
        "Intellectual Property",
        "Medical Malpractice",
        "Business Law",
        "Insurance Law",
        "Consumer Protection",
        "Environmental Law",
        "Securities Law",
        "Administrative Law",
        "Entertainment Law"
    ]
    
    # Geographic locations (major US cities)
    locations = [
        "New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX",
        "Phoenix, AZ", "Philadelphia, PA", "San Antonio, TX", "San Diego, CA",
        "Dallas, TX", "San Jose, CA", "Austin, TX", "Jacksonville, FL",
        "Fort Worth, TX", "Columbus, OH", "Charlotte, NC", "San Francisco, CA",
        "Indianapolis, IN", "Seattle, WA", "Denver, CO", "Washington, DC",
        "Boston, MA", "El Paso, TX", "Nashville, TN", "Detroit, MI",
        "Portland, OR", "Memphis, TN", "Louisville, KY", "Baltimore, MD",
        "Milwaukee, WI", "Albuquerque, NM", "Tucson, AZ", "Fresno, CA",
        "Sacramento, CA", "Kansas City, MO", "Mesa, AZ", "Atlanta, GA",
        "Omaha, NE", "Colorado Springs, CO", "Raleigh, NC", "Virginia Beach, VA"
    ]
    
    # First names for lawyers
    first_names_male = [
        "James", "John", "Robert", "Michael", "William", "David", "Richard", "Joseph",
        "Thomas", "Christopher", "Charles", "Daniel", "Matthew", "Anthony", "Mark",
        "Donald", "Steven", "Paul", "Andrew", "Kenneth", "Joshua", "Kevin", "Brian",
        "George", "Timothy", "Ronald", "Jason", "Edward", "Jeffrey", "Ryan", "Jacob"
    ]
    
    first_names_female = [
        "Mary", "Patricia", "Jennifer", "Linda", "Elizabeth", "Barbara", "Susan",
        "Jessica", "Sarah", "Karen", "Lisa", "Nancy", "Betty", "Helen", "Sandra",
        "Donna", "Carol", "Ruth", "Sharon", "Michelle", "Laura", "Sarah", "Kimberly",
        "Deborah", "Dorothy", "Lisa", "Nancy", "Karen", "Betty", "Helen", "Sandra"
    ]
    
    # Last names for lawyers
    last_names = [
        "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
        "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
        "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson",
        "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker",
        "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill",
        "Flores", "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell",
        "Mitchell", "Carter", "Roberts", "Gomez", "Phillips", "Evans", "Turner",
        "Diaz", "Parker", "Cruz", "Edwards", "Collins", "Reyes", "Stewart", "Morris"
    ]
    
    # Law firm names and profile picture URLs
    law_firms = [
        "Associates", "& Partners", "Law Group", "Legal Services", "& Associates",
        "Law Firm", "Legal Group", "& Co.", "Attorneys", "Legal Associates"
    ]
    
    # Profile picture URLs (using placeholder services)
    profile_pics = [
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face",
        "https://images.unsplash.com/photo-1566492031773-4f4e44671d66?w=150&h=150&fit=crop&crop=face"
    ]
    
    lawyers_data = []
    
    # Generate 180 lawyers
    for i in range(180):
        # Randomly choose gender for name generation
        is_male = random.choice([True, False])
        first_name = random.choice(first_names_male if is_male else first_names_female)
        last_name = random.choice(last_names)
        
        # Generate email based on name
        email_base = f"{first_name.lower()}.{last_name.lower()}"
        email = f"{email_base}@{random.choice(['lawfirm', 'legal', 'attorney'])}.com"
        
        # Ensure unique emails by adding numbers if needed
        if any(lawyer['email'] == email for lawyer in lawyers_data):
            email = f"{email_base}{random.randint(1, 999)}@{random.choice(['lawfirm', 'legal', 'attorney'])}.com"
        
        # Generate experience (1-40 years)
        experience = random.randint(1, 40)
        
        # Generate specialization
        specialization = random.choice(specializations)
        
        # Generate location
        location = random.choice(locations)
        
        # Generate profile picture
        profile_pic = random.choice(profile_pics)
        
        # Create password (will be hashed)
        password = "lawyer123"  # Default password for all lawyers
        
        lawyer = {
            'name': f"{first_name} {last_name}",
            'email': email,
            'password': hash_password(password),
            'role': 'lawyer',
            'experience': experience,
            'location': location,
            'profile_pic': profile_pic,
            'specialization': specialization
        }
        
        lawyers_data.append(lawyer)
    
    return lawyers_data

def generate_lawyer_cases_data(lawyer_id, specialization, experience):
    """Generate realistic case history for a lawyer based on their specialization and experience"""
    
    # Map specializations to case types from your ML system
    specialization_case_mapping = {
        "Family Law": ["Family"],
        "Civil Litigation": ["Civil"],
        "Personal Injury": ["Civil"],
        "Criminal Defense": ["Criminal"],
        "Corporate Law": ["Corporate"],
        "Employment Law": ["Corporate"],
        "Real Estate Law": ["Civil"],
        "Contract Law": ["Civil", "Corporate"],
        "Immigration Law": ["Civil"],
        "Bankruptcy Law": ["Civil"],
        "Tax Law": ["Corporate"],
        "Intellectual Property": ["Corporate"],
        "Medical Malpractice": ["Civil"],
        "Business Law": ["Corporate"],
        "Insurance Law": ["Civil"],
        "Consumer Protection": ["Civil"],
        "Environmental Law": ["Corporate"],
        "Securities Law": ["Corporate"],
        "Administrative Law": ["Corporate"],
        "Entertainment Law": ["Corporate"]
    }
    
    # Determine case types this lawyer handles
    primary_case_types = specialization_case_mapping.get(specialization, ["Civil"])
    
    # Calculate number of cases based on experience
    # New lawyers: 2-15 cases, Experienced: 20-100+ cases
    if experience <= 3:
        num_cases = random.randint(2, 15)
    elif experience <= 10:
        num_cases = random.randint(15, 50)
    elif experience <= 20:
        num_cases = random.randint(40, 100)
    else:
        num_cases = random.randint(80, 200)
    
    cases = []
    
    for _ in range(num_cases):
        # 70% primary case type, 30% other types
        if random.random() < 0.7:
            case_type = random.choice(primary_case_types)
        else:
            case_type = random.choice(["Family", "Civil", "Criminal", "Corporate"])
        
        # Calculate win probability based on experience and case type
        base_win_rate = 0.5
        
        # Experience bonus (more experienced lawyers have higher win rates)
        experience_bonus = min(0.25, experience * 0.01)
        
        # Specialization bonus (higher win rate for primary specialization)
        specialization_bonus = 0.15 if case_type in primary_case_types else 0
        
        # Case type difficulty adjustment
        case_difficulty = {
            "Family": 0.05,    # Slightly easier
            "Civil": 0.0,      # Neutral
            "Criminal": -0.1,  # Harder (prosecution has resources)
            "Corporate": 0.08  # Easier (business disputes often settle)
        }
        
        win_probability = base_win_rate + experience_bonus + specialization_bonus + case_difficulty.get(case_type, 0)
        win_probability = max(0.1, min(0.9, win_probability))  # Clamp between 0.1 and 0.9
        
        # Determine result based on probability
        result = "win" if random.random() < win_probability else "loss"
        
        # Generate case date (within lawyer's career span)
        days_ago = random.randint(1, experience * 365)
        case_date = datetime.utcnow() - timedelta(days=days_ago)
        
        case = {
            'lawyer_id': lawyer_id,
            'case_type': case_type,
            'result': result,
            'created_at': case_date
        }
        
        cases.append(case)
    
    return cases

def insert_lawyers_to_db():
    """Insert generated lawyers and their cases into the database"""
    
    db = next(get_db())
    
    try:
        # Generate lawyers data
        print("Generating lawyer data...")
        lawyers_data = generate_lawyers_data()
        print(f"Generated {len(lawyers_data)} lawyers")
        
        # Insert lawyers
        lawyer_objects = []
        for lawyer_data in lawyers_data:
            lawyer = User(**lawyer_data)
            db.add(lawyer)
            lawyer_objects.append(lawyer)
        
        # Commit to get lawyer IDs
        db.commit()
        
        # Refresh to get IDs
        for lawyer in lawyer_objects:
            db.refresh(lawyer)
        
        print("Lawyers inserted successfully!")
        
        # Generate and insert cases for each lawyer
        print("Generating case histories...")
        total_cases = 0
        
        for lawyer in lawyer_objects:
            cases_data = generate_lawyer_cases_data(
                lawyer.id, 
                lawyer.specialization, 
                lawyer.experience
            )
            
            for case_data in cases_data:
                case = LawyerCase(**case_data)
                db.add(case)
            
            total_cases += len(cases_data)
            
            if lawyer.id % 20 == 0:  # Progress indicator
                print(f"Generated cases for {lawyer.id} lawyers...")
        
        # Final commit
        db.commit()
        
        print(f"Successfully inserted {len(lawyers_data)} lawyers with {total_cases} total cases!")
        
        # Print summary statistics
        print("\n=== SUMMARY ===")
        print(f"Total Lawyers: {len(lawyers_data)}")
        print(f"Total Cases: {total_cases}")
        print(f"Average Cases per Lawyer: {total_cases/len(lawyers_data):.1f}")
        
        # Specialization distribution
        spec_count = {}
        for lawyer in lawyers_data:
            spec = lawyer['specialization']
            spec_count[spec] = spec_count.get(spec, 0) + 1
        
        print("\nSpecialization Distribution:")
        for spec, count in sorted(spec_count.items()):
            print(f"  {spec}: {count} lawyers")
        
        # Location distribution (top 10)
        loc_count = {}
        for lawyer in lawyers_data:
            loc = lawyer['location']
            loc_count[loc] = loc_count.get(loc, 0) + 1
        
        print("\nTop 10 Locations:")
        for loc, count in sorted(loc_count.items(), key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {loc}: {count} lawyers")
            
    except Exception as e:
        print(f"Error inserting data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("Starting lawyer data generation...")
    print("This will create 180 lawyers with realistic case histories.")
    print("Each lawyer will have cases based on their specialization and experience level.")
    print()
    
    # Auto-proceed without confirmation for automation
    print("Proceeding with data generation...")
    insert_lawyers_to_db()
    print("\nData generation complete!")
    print("You can now test the lawyer recommendation system with real data.")