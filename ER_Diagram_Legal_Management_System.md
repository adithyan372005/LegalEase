# Entity Relationship (ER) Diagram - Legal Case Management System

## Overview
This ER diagram represents the database structure for a Legal Case Management System that connects clients with lawyers using AI-powered case prediction and matching.

## Entities and Attributes

### 1. **User** (Central Entity)
- **Primary Key:** id (Integer, Auto-increment)
- **Attributes:**
  - name (String, 255, NOT NULL)
  - email (String, 255, UNIQUE, NOT NULL)
  - password (String, 255, NOT NULL)
  - role (String, 50, NOT NULL) - Values: 'admin', 'lawyer', 'client'
  - experience (Integer, DEFAULT 0)
  - location (String, 255, NULLABLE)
  - profile_pic (String, 500, NULLABLE)
  - specialization (String, 255, NULLABLE)
  - created_at (DateTime, DEFAULT NOW)

### 2. **ClientCase**
- **Primary Key:** id (Integer, Auto-increment)
- **Foreign Keys:** 
  - client_id → User.id
- **Attributes:**
  - description (Text, NOT NULL)
  - predicted_case_type (String, 100, NULLABLE)
  - predicted_win_probability (Float, NULLABLE)
  - predicted_duration_months (Integer, NULLABLE)
  - is_deleted (Boolean, DEFAULT FALSE)
  - status (String, 50, DEFAULT 'submitted') - Values: 'submitted', 'pending', 'accepted', 'declined', 'completed'
  - created_at (DateTime, DEFAULT NOW)

### 3. **LawyerCase**
- **Primary Key:** id (Integer, Auto-increment)
- **Foreign Keys:** 
  - lawyer_id → User.id
- **Attributes:**
  - case_type (String, 100, NOT NULL)
  - result (String, 50, NOT NULL) - Values: 'win', 'loss'
  - created_at (DateTime, DEFAULT NOW)

### 4. **Verdict**
- **Primary Key:** id (Integer, Auto-increment)
- **Foreign Keys:** 
  - lawyer1_id → User.id
  - lawyer2_id → User.id
  - winner_id → User.id
- **Attributes:**
  - case_title (String, 255, NOT NULL)
  - location (String, 255, NULLABLE)
  - case_type (String, 100, NULLABLE)
  - created_at (DateTime, DEFAULT NOW)

### 5. **CaseRequest**
- **Primary Key:** id (Integer, Auto-increment)
- **Foreign Keys:** 
  - client_case_id → ClientCase.id
  - lawyer_id → User.id
  - client_id → User.id
- **Attributes:**
  - status (String, 50, DEFAULT 'pending') - Values: 'pending', 'accepted', 'declined'
  - created_at (DateTime, DEFAULT NOW)
  - updated_at (DateTime, DEFAULT NOW, ON UPDATE NOW)

### 6. **Review**
- **Primary Key:** id (Integer, Auto-increment)
- **Foreign Keys:** 
  - client_id → User.id
  - lawyer_id → User.id
  - case_id → ClientCase.id
- **Attributes:**
  - rating (Integer, NOT NULL) - Range: 1-5
  - comment (Text, NULLABLE)
  - created_at (DateTime, DEFAULT NOW)

## Relationships and Cardinalities

### User Entity Relationships:

#### 1. **User ↔ ClientCase** (Client Role)
- **Relationship Type:** One-to-Many
- **Cardinality:** 1:N
- **Description:** One client can have multiple cases
- **Foreign Key:** ClientCase.client_id → User.id
- **Business Rule:** Only users with role='client' can have client cases

#### 2. **User ↔ LawyerCase** (Lawyer Role)
- **Relationship Type:** One-to-Many
- **Cardinality:** 1:N
- **Description:** One lawyer can have multiple historical cases
- **Foreign Key:** LawyerCase.lawyer_id → User.id
- **Business Rule:** Only users with role='lawyer' can have lawyer cases

#### 3. **User ↔ Verdict** (Lawyer1 Role)
- **Relationship Type:** One-to-Many
- **Cardinality:** 1:N
- **Description:** One lawyer can participate as lawyer1 in multiple verdicts
- **Foreign Key:** Verdict.lawyer1_id → User.id

#### 4. **User ↔ Verdict** (Lawyer2 Role)
- **Relationship Type:** One-to-Many
- **Cardinality:** 1:N
- **Description:** One lawyer can participate as lawyer2 in multiple verdicts
- **Foreign Key:** Verdict.lawyer2_id → User.id

#### 5. **User ↔ Verdict** (Winner Role)
- **Relationship Type:** One-to-Many
- **Cardinality:** 1:N
- **Description:** One lawyer can be winner in multiple verdicts
- **Foreign Key:** Verdict.winner_id → User.id
- **Business Rule:** winner_id must be either lawyer1_id or lawyer2_id

#### 6. **User ↔ CaseRequest** (Client Role)
- **Relationship Type:** One-to-Many
- **Cardinality:** 1:N
- **Description:** One client can send multiple case requests
- **Foreign Key:** CaseRequest.client_id → User.id
- **Relationship Name:** sent_case_requests

#### 7. **User ↔ CaseRequest** (Lawyer Role)
- **Relationship Type:** One-to-Many
- **Cardinality:** 1:N
- **Description:** One lawyer can receive multiple case requests
- **Foreign Key:** CaseRequest.lawyer_id → User.id
- **Relationship Name:** received_case_requests

#### 8. **User ↔ Review** (Client Role)
- **Relationship Type:** One-to-Many
- **Cardinality:** 1:N
- **Description:** One client can write multiple reviews
- **Foreign Key:** Review.client_id → User.id
- **Relationship Name:** client_reviews

#### 9. **User ↔ Review** (Lawyer Role)
- **Relationship Type:** One-to-Many
- **Cardinality:** 1:N
- **Description:** One lawyer can receive multiple reviews
- **Foreign Key:** Review.lawyer_id → User.id
- **Relationship Name:** lawyer_reviews

### ClientCase Entity Relationships:

#### 10. **ClientCase ↔ CaseRequest**
- **Relationship Type:** One-to-Many
- **Cardinality:** 1:N
- **Description:** One client case can have multiple case requests (sent to different lawyers)
- **Foreign Key:** CaseRequest.client_case_id → ClientCase.id

#### 11. **ClientCase ↔ Review**
- **Relationship Type:** One-to-Many
- **Cardinality:** 1:N
- **Description:** One client case can have multiple reviews (if multiple lawyers worked on it)
- **Foreign Key:** Review.case_id → ClientCase.id

## Complex Relationships and Business Rules

### 1. **CaseRequest Triangle Relationship**
```
Client (User) ←→ CaseRequest ←→ Lawyer (User)
                    ↓
              ClientCase
```
- **Description:** A case request connects a specific client case with a specific lawyer
- **Business Rules:**
  - client_id in CaseRequest must match client_id in the associated ClientCase
  - lawyer_id must reference a User with role='lawyer'
  - client_id must reference a User with role='client'

### 2. **Review Triangle Relationship**
```
Client (User) ←→ Review ←→ Lawyer (User)
                 ↓
            ClientCase
```
- **Description:** A review connects a client, lawyer, and the case they worked on together
- **Business Rules:**
  - The client_id in Review must match the client_id in the associated ClientCase
  - There must be an accepted CaseRequest linking the lawyer and client case before a review can be created

### 3. **Verdict Lawyer Relationships**
```
Lawyer1 (User) ←→ Verdict ←→ Lawyer2 (User)
                    ↓
               Winner (User)
```
- **Business Rules:**
  - All three foreign keys (lawyer1_id, lawyer2_id, winner_id) must reference Users with role='lawyer'
  - winner_id must be either lawyer1_id or lawyer2_id
  - lawyer1_id ≠ lawyer2_id (lawyers cannot compete against themselves)

## Key Indexes and Constraints

### Primary Keys:
- User.id
- ClientCase.id
- LawyerCase.id
- Verdict.id
- CaseRequest.id
- Review.id

### Unique Constraints:
- User.email (UNIQUE)

### Foreign Key Constraints:
- ClientCase.client_id → User.id
- LawyerCase.lawyer_id → User.id
- Verdict.lawyer1_id → User.id
- Verdict.lawyer2_id → User.id
- Verdict.winner_id → User.id
- CaseRequest.client_case_id → ClientCase.id
- CaseRequest.lawyer_id → User.id
- CaseRequest.client_id → User.id
- Review.client_id → User.id
- Review.lawyer_id → User.id
- Review.case_id → ClientCase.id

### Recommended Indexes:
- User.email (for login performance)
- User.role (for role-based queries)
- ClientCase.client_id (for client dashboard)
- LawyerCase.lawyer_id (for lawyer statistics)
- CaseRequest.lawyer_id (for lawyer dashboard)
- CaseRequest.client_case_id (for case tracking)
- Review.lawyer_id (for lawyer ratings)

## Data Integrity Rules

1. **Role-based Data Integrity:**
   - Only users with role='client' should have records in ClientCase
   - Only users with role='lawyer' should have records in LawyerCase
   - Only users with role='admin' should upload Verdicts

2. **Status Transitions:**
   - ClientCase.status: submitted → pending → accepted/declined → completed
   - CaseRequest.status: pending → accepted/declined

3. **Rating Constraints:**
   - Review.rating must be between 1 and 5 (inclusive)

4. **Temporal Constraints:**
   - Reviews can only be created after a CaseRequest is accepted
   - CaseRequests can only reference active (not deleted) ClientCases

## System Workflow Data Flow

1. **Case Submission Flow:**
   ```
   Client → ClientCase → ML Prediction → CaseRequest → Lawyer
   ```

2. **Case Acceptance Flow:**
   ```
   Lawyer → CaseRequest (status=accepted) → ClientCase (status=accepted) → Review
   ```

3. **Historical Data Flow:**
   ```
   Admin → Verdict → LawyerCase (auto-generated) → Lawyer Statistics
   ```

This ER diagram represents a comprehensive legal case management system that supports client-lawyer matching, case prediction using ML, and performance tracking through historical verdicts and reviews.