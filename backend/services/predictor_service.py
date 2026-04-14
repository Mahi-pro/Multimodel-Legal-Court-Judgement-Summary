import pandas as pd
import numpy as np
from huggingface_hub import hf_hub_download
import joblib
from sentence_transformers import SentenceTransformer

# Load models and preprocessors from Hugging Face
REPO_ID = "Shyam-duba/legal-case-predictor"
print("Loading predictor models from HuggingFace, this might take a minute...")
clf = joblib.load(hf_hub_download(repo_id=REPO_ID, filename="xgb_classifier.pkl"))
reg = joblib.load(hf_hub_download(repo_id=REPO_ID, filename="rf_regressor.pkl"))
label_encoder = joblib.load(hf_hub_download(repo_id=REPO_ID, filename="label_encoder.pkl"))
cat_columns = joblib.load(hf_hub_download(repo_id=REPO_ID, filename="cat_columns.pkl"))
embed_model = SentenceTransformer("all-MiniLM-L6-v2")
print("Predictor models loaded successfully!")

def predict_case(case_description, court_level, case_category):
    # Get text embeddings
    desc_vec = embed_model.encode([case_description])
    
    # Process categorical variables
    cat_input = pd.DataFrame([[court_level, case_category]], columns=["Court_Level", "Case_Category"])
    cat_vec = pd.get_dummies(cat_input).reindex(columns=cat_columns, fill_value=0).values
    
    # Combine features
    X_input = np.hstack([desc_vec, cat_vec])
    
    # Predict Decision (Classification)
    proba = clf.predict_proba(X_input)[0]
    max_proba = float(max(proba))
    decision = label_encoder.inverse_transform([proba.argmax()])[0]
    
    # Predict Win Probability (Regression)
    probability = float(reg.predict(X_input)[0])
    
    # Apply keyword overrides
    text = case_description.lower()
    if "partial" in text or "reduce" in text or "in part" in text:
        decision = "Partially Allowed"
        
    if any(k in text for k in ["ruled in favor", "full damages", "petition accepted", "granted in full", "full relief"]):
        decision = "Won"
        
    # Calculate confidence tier
    tier = "High" if max_proba >= 0.75 else "Medium" if max_proba >= 0.55 else "Low"
    
    return {
        "predicted_decision": decision,
        "confidence_score": round(max_proba, 2),
        "confidence_tier": tier,
        "predicted_probability": round(probability, 2)
    }
