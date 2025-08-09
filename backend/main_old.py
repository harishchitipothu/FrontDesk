from flask import Flask, jsonify
from flask_cors import CORS
import pdfplumber
import os

app = Flask(__name__)
CORS(app)

PDF_FILENAME = "Package.pdf"
PDF_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), PDF_FILENAME))

@app.route('/api/pdf-text', methods=['GET'])
def get_pdf_text():
    if not os.path.exists(PDF_PATH):
        return jsonify({"error": "PDF not found."}), 404
    with pdfplumber.open(PDF_PATH) as pdf:
        text = ""
        for page in pdf.pages:
            text += page.extract_text() or ""
    return jsonify({"text": text})

@app.route('/api/pdf-room/<room_number>', methods=['GET'])
def get_room_info(room_number):
    if not os.path.exists(PDF_PATH):
        return jsonify({"error": "PDF not found."}), 404
    with pdfplumber.open(PDF_PATH) as pdf:
        lines = []
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                for line in page_text.splitlines():
                    # Assumes room number is at the start of the line
                    if line.strip().startswith(room_number):
                        lines.append(line)
    return jsonify({"room": room_number, "lines": lines})

if __name__ == "__main__":
    app.run(debug=True)
