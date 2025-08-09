import re
from flask import Flask, jsonify
from flask_cors import CORS
import pdfplumber
import os

app = Flask(__name__)
CORS(app)

PDF_FILENAME = "Package.pdf"
PDF_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), PDF_FILENAME))

# Improved regex: stops capturing name at travel agent/company, right before the T- or C- or at the date
ROW_REGEX = re.compile(
    r"^(?P<room>\d{3})\s+(?P<name>[\w.,+\-\s]+?)(?=\s+(?:T-|C-)|\s+\d{2}/\d{2}/\d{2})[^\d]*(?P<arr_date>\d{2}/\d{2}/\d{2})(?P<dep_date>\d{2}/\d{2}/\d{2})"
)

@app.route('/api/pdf-room/<room_number>', methods=['GET'])
def get_room_info(room_number):
    if not os.path.exists(PDF_PATH):
        return jsonify({"error": "PDF not found."}), 404

    results = []
    with pdfplumber.open(PDF_PATH) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                for line in page_text.splitlines():
                    line = line.strip()
                    # Only process lines that start with the room number
                    if re.match(rf"^{re.escape(room_number)}\s", line):
                        match = ROW_REGEX.match(line)
                        if match:
                            results.append({
                                "room": match.group("room"),
                                "name": match.group("name").strip(),
                                "arrival_date": match.group("arr_date"),
                                "departure_date": match.group("dep_date"),
                            })
    return jsonify({"room": room_number, "results": results})

@app.route('/api/pdf-text', methods=['GET'])
def get_pdf_text():
    if not os.path.exists(PDF_PATH):
        return jsonify({"error": "PDF not found."}), 404

    all_text = ""
    with pdfplumber.open(PDF_PATH) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                all_text += page_text + "\n"
    return jsonify({"text": all_text})

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=True)