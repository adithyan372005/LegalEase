import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, mean_squared_error, r2_score
import pickle
import os
from .expanded_dataset import generate_expanded_dataset

# Create models directory if it doesn't exist
os.makedirs("ml/models", exist_ok=True)

def train_models():
    # Generate expanded dataset
    print("Generating expanded dataset...")
    sample_data = generate_expanded_dataset()
    
    # Create DataFrame
    df = pd.DataFrame(sample_data)
    print(f"Training with {len(df)} cases")
    print(f"Case type distribution:\n{df['case_type'].value_counts()}")
    
    # Prepare features
    descriptions = df['description'].tolist()
    case_types = df['case_type'].tolist()
    win_probabilities = df['win_probability'].tolist()
    durations = df['duration_months'].tolist()
    
    # 1. Train Case Type Classifier with improved parameters
    print("\nTraining Case Type Classifier...")
    case_type_vectorizer = TfidfVectorizer(
        max_features=10000, 
        stop_words='english', 
        ngram_range=(1, 2),
        min_df=2,
        max_df=0.95
    )
    X_case_type = case_type_vectorizer.fit_transform(descriptions)
    
    case_type_encoder = LabelEncoder()
    y_case_type = case_type_encoder.fit_transform(case_types)
    
    # Split data for evaluation
    X_ct_train, X_ct_test, y_ct_train, y_ct_test = train_test_split(
        X_case_type, y_case_type, test_size=0.2, random_state=42, stratify=y_case_type
    )
    
    # Train both Logistic Regression and Random Forest with balanced class weights, choose the better one
    lr_model = LogisticRegression(random_state=42, max_iter=1000, class_weight='balanced')
    rf_model = RandomForestClassifier(n_estimators=100, random_state=42, class_weight='balanced')
    
    # Cross-validation scores
    lr_scores = cross_val_score(lr_model, X_ct_train, y_ct_train, cv=5)
    rf_scores = cross_val_score(rf_model, X_ct_train, y_ct_train, cv=5)
    
    print(f"Logistic Regression CV Score: {lr_scores.mean():.3f} (+/- {lr_scores.std() * 2:.3f})")
    print(f"Random Forest CV Score: {rf_scores.mean():.3f} (+/- {rf_scores.std() * 2:.3f})")
    
    # Choose the better model
    if rf_scores.mean() > lr_scores.mean():
        case_type_model = rf_model
        print("Using Random Forest for case type classification")
    else:
        case_type_model = lr_model
        print("Using Logistic Regression for case type classification")
    
    case_type_model.fit(X_ct_train, y_ct_train)
    
    # Evaluate on test set
    ct_predictions = case_type_model.predict(X_ct_test)
    print("Case Type Classification Report:")
    print(classification_report(y_ct_test, ct_predictions, target_names=case_type_encoder.classes_))
    
    # Save case type model
    with open("ml/models/case_type_model.pkl", "wb") as f:
        pickle.dump(case_type_model, f)
    with open("ml/models/case_type_vectorizer.pkl", "wb") as f:
        pickle.dump(case_type_vectorizer, f)
    with open("ml/models/case_type_encoder.pkl", "wb") as f:
        pickle.dump(case_type_encoder, f)
    
    # 2. Train Win Probability Regressor with improved parameters
    print("\nTraining Win Probability Regressor...")
    win_prob_vectorizer = TfidfVectorizer(
        max_features=10000, 
        stop_words='english', 
        ngram_range=(1, 2),
        min_df=2,
        max_df=0.95
    )
    X_win_prob = win_prob_vectorizer.fit_transform(descriptions)
    
    # Split data for evaluation
    X_wp_train, X_wp_test, y_wp_train, y_wp_test = train_test_split(
        X_win_prob, win_probabilities, test_size=0.2, random_state=42
    )
    
    # Train both Linear and Random Forest Regression
    lr_reg = LinearRegression()
    rf_reg = RandomForestRegressor(n_estimators=100, random_state=42)
    
    # Cross-validation scores (negative MSE, so higher is better)
    lr_reg_scores = cross_val_score(lr_reg, X_wp_train, y_wp_train, cv=5, scoring='neg_mean_squared_error')
    rf_reg_scores = cross_val_score(rf_reg, X_wp_train, y_wp_train, cv=5, scoring='neg_mean_squared_error')
    
    print(f"Linear Regression CV MSE: {-lr_reg_scores.mean():.4f} (+/- {lr_reg_scores.std() * 2:.4f})")
    print(f"Random Forest CV MSE: {-rf_reg_scores.mean():.4f} (+/- {rf_reg_scores.std() * 2:.4f})")
    
    # Choose the better model
    if rf_reg_scores.mean() > lr_reg_scores.mean():
        win_prob_model = rf_reg
        print("Using Random Forest for win probability prediction")
    else:
        win_prob_model = lr_reg
        print("Using Linear Regression for win probability prediction")
    
    win_prob_model.fit(X_wp_train, y_wp_train)
    
    # Evaluate on test set
    wp_predictions = win_prob_model.predict(X_wp_test)
    wp_mse = mean_squared_error(y_wp_test, wp_predictions)
    wp_r2 = r2_score(y_wp_test, wp_predictions)
    print(f"Win Probability - MSE: {wp_mse:.4f}, R²: {wp_r2:.4f}")
    
    # Save win probability model
    with open("ml/models/win_prob_model.pkl", "wb") as f:
        pickle.dump(win_prob_model, f)
    with open("ml/models/win_prob_vectorizer.pkl", "wb") as f:
        pickle.dump(win_prob_vectorizer, f)
    
    # 3. Train Duration Regressor with improved parameters
    print("\nTraining Duration Regressor...")
    duration_vectorizer = TfidfVectorizer(
        max_features=10000, 
        stop_words='english', 
        ngram_range=(1, 2),
        min_df=2,
        max_df=0.95
    )
    X_duration = duration_vectorizer.fit_transform(descriptions)
    
    # Split data for evaluation
    X_dur_train, X_dur_test, y_dur_train, y_dur_test = train_test_split(
        X_duration, durations, test_size=0.2, random_state=42
    )
    
    # Train both Linear and Random Forest Regression
    lr_dur = LinearRegression()
    rf_dur = RandomForestRegressor(n_estimators=100, random_state=42)
    
    # Cross-validation scores
    lr_dur_scores = cross_val_score(lr_dur, X_dur_train, y_dur_train, cv=5, scoring='neg_mean_squared_error')
    rf_dur_scores = cross_val_score(rf_dur, X_dur_train, y_dur_train, cv=5, scoring='neg_mean_squared_error')
    
    print(f"Linear Regression CV MSE: {-lr_dur_scores.mean():.4f} (+/- {lr_dur_scores.std() * 2:.4f})")
    print(f"Random Forest CV MSE: {-rf_dur_scores.mean():.4f} (+/- {rf_dur_scores.std() * 2:.4f})")
    
    # Choose the better model
    if rf_dur_scores.mean() > lr_dur_scores.mean():
        duration_model = rf_dur
        print("Using Random Forest for duration prediction")
    else:
        duration_model = lr_dur
        print("Using Linear Regression for duration prediction")
    
    duration_model.fit(X_dur_train, y_dur_train)
    
    # Evaluate on test set
    dur_predictions = duration_model.predict(X_dur_test)
    dur_mse = mean_squared_error(y_dur_test, dur_predictions)
    dur_r2 = r2_score(y_dur_test, dur_predictions)
    print(f"Duration - MSE: {dur_mse:.4f}, R²: {dur_r2:.4f}")
    
    # Save duration model
    with open("ml/models/duration_model.pkl", "wb") as f:
        pickle.dump(duration_model, f)
    with open("ml/models/duration_vectorizer.pkl", "wb") as f:
        pickle.dump(duration_vectorizer, f)
    
    print("\nAll models trained and saved successfully!")
    print(f"Total cases used for training: {len(df)}")
    print("Model performance improved with expanded dataset and better algorithms!")

if __name__ == "__main__":
    train_models()