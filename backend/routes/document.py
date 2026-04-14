import os
import tempfile
from flask import Blueprint, request, jsonify
from services.document_service import process_document

document_bp = Blueprint("document", __name__)

@document_bp.route("/document", methods=["POST"])
def document():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
        
    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "Empty filename"}), 400
        
    query = request.form.get("query", "")
    
    try:
        # Create temp dir in a safe way
        temp_dir = tempfile.gettempdir()
        temp_path = os.path.join(temp_dir, file.filename)
        file.save(temp_path)
        
        result = process_document(temp_path, query, file.content_type)
        
        # Cleanup
        if os.path.exists(temp_path):
            os.remove(temp_path)
            
        return jsonify({"result": result})
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
