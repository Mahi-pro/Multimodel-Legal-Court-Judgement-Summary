from flask import Blueprint, request, jsonify
from services.predictor_service import predict_case

predictor_bp = Blueprint("predictor", __name__)

@predictor_bp.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()
    if not data or "case_description" not in data or "court_level" not in data or "case_category" not in data:
        return jsonify({"error": "Missing required fields"}), 400
        
    try:
        result = predict_case(
            data["case_description"], 
            data["court_level"], 
            data["case_category"]
        )
        return jsonify(result)
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
