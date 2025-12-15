# LegalEase - AI-Powered Legal Case Management System

LegalEase is a comprehensive full-stack legal case management system that uses AI to predict case outcomes and recommend lawyers. The system serves three types of users: Admins, Lawyers, and Clients.

## Features

### Admin Module
- Upload case verdicts with lawyer selection and winner designation
- Automatically track lawyer win/loss records
- View all uploaded verdicts

### Lawyer Module
- Update profile information (experience, location, specialization, etc.)
- View performance statistics and win rates by case type
- Track overall performance metrics

### Client Module
- Submit case descriptions for AI analysis
- Get predictions for case type, win probability, and duration
- Receive lawyer recommendations based on case type and location
- View case submission history

### AI/ML Module
- Case type classification (Civil, Criminal, Family, Corporate)
- Win probability prediction
- Case duration estimation
- Lawyer recommendation engine

## Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **MySQL** - Database with SQLAlchemy ORM
- **JWT Authentication** - Secure token-based authentication
- **Bcrypt** - Password hashing
- **Scikit-learn** - Machine learning models
- **TF-IDF Vectorization** - Text feature extraction

### Frontend
- **React 18** - Modern React with hooks
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API calls
- **React Router** - Client-side routing
- **Context API** - State management

## Project Structure

```
backend/
├── main.py                 # FastAPI application entry point
├── requirements.txt        # Python dependencies
├── .env.example           # Environment variables template
├── database/
│   ├── connection.py      # Database connection setup
│   └── models.py          # SQLAlchemy models
├── routers/
│   ├── auth.py           # Authentication routes
│   ├── admin.py          # Admin functionality routes
│   ├── lawyers.py        # Lawyer functionality routes
│   └── clients.py        # Client functionality routes
├── ml/
│   ├── train_models.py   # ML model training script
│   ├── predictor.py      # ML prediction functions
│   └── models/           # Saved ML models directory
├── utils/
│   ├── jwt_handler.py    # JWT token handling
│   └── password_handler.py # Password hashing utilities
└── schemas/
    ├── auth.py           # Authentication schemas
    ├── admin.py          # Admin schemas
    ├── lawyers.py        # Lawyer schemas
    └── clients.py        # Client schemas

frontend/
├── src/
│   ├── api/
│   │   └── axiosClient.js    # Axios configuration
│   ├── context/
│   │   └── AuthContext.jsx   # Authentication context
│   ├── components/
│   │   ├── Navbar.jsx        # Navigation component
│   │   └── ProtectedRoute.jsx # Route protection
│   ├── pages/
│   │   ├── Login.jsx         # Login page
│   │   ├── Signup.jsx        # Registration page
│   │   ├── AdminUploadVerdict.jsx # Admin dashboard
│   │   ├── LawyerDashboard.jsx    # Lawyer dashboard
│   │   ├── ClientCaseForm.jsx     # Case submission form
│   │   ├── ClientResults.jsx      # Results and history
│   │   └── NotFound.jsx      # 404 page
│   ├── styles/
│   │   └── globals.css       # Global styles
│   ├── App.jsx              # Main app component
│   └── index.js             # React entry point
├── tailwind.config.js       # Tailwind configuration
└── package.json            # Node.js dependencies
```

## Installation & Setup

### Prerequisites
- Python 3.11+
- Node.js 16+
- MySQL 8.0+

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your database credentials:
   ```
   DATABASE_URL=mysql+pymysql://username:password@localhost:3306/legalease_db
   JWT_SECRET_KEY=your-secret-key-here
   JWT_ALGORITHM=HS256
   JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30
   ```

5. **Create MySQL database:**
   ```sql
   CREATE DATABASE legalease_db;
   ```

6. **Start the backend server:**
   ```bash
   uvicorn main:app --reload
   ```
   The API will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```
   The application will be available at `http://localhost:3000`

## API Documentation

Once the backend is running, you can access the interactive API documentation at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Usage

### Admin Workflow
1. Login with admin credentials
2. Navigate to "Upload Verdict"
3. Select two lawyers and the winner
4. Fill in case details and submit
5. View all verdicts in the verdicts list

### Lawyer Workflow
1. Sign up as a lawyer with experience and specialization
2. Login and go to dashboard
3. Update profile information
4. View performance statistics and win rates

### Client Workflow
1. Sign up as a client
2. Login and go to "Submit Case"
3. Enter detailed case description
4. Review AI predictions and lawyer recommendations
5. View case history in "My Cases"

## Machine Learning Models

The system uses three ML models:

1. **Case Type Classifier**: LogisticRegression model that predicts whether a case is Civil, Criminal, Family, or Corporate
2. **Win Probability Regressor**: LinearRegression model that estimates the probability of winning (0-1)
3. **Duration Regressor**: LinearRegression model that predicts case duration in months

Models are trained using TF-IDF vectorization of case descriptions and automatically load when the backend starts.

## Database Schema

### Users Table
- Stores all user information (admins, lawyers, clients)
- Includes role-based fields like experience and specialization

### Lawyer Cases Table
- Tracks individual case outcomes for each lawyer
- Used for calculating win rates and performance metrics

### Verdicts Table
- Stores case verdict information uploaded by admins
- Links two lawyers and identifies the winner

### Client Cases Table
- Stores client case submissions and AI predictions
- Maintains history of all client interactions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.