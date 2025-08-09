import re
from flask import Flask, jsonify
from flask_cors import CORS
import pdfplumber
import os

app = Flask(__name__)
CORS(app)

PDF_FILENAME = "Package.pdf"
PDF_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), PDF_FILENAME))

@app.route('/api/pdf-room/<room_number>', methods=['GET'])
def get_room_info(room_number):
    if not os.path.exists(PDF_PATH):
        return jsonify({"error": "PDF not found."}), 404

    pattern = re.compile(
        r"^" + re.escape(room_number) + r"\s+\S+\s+\S+\s+\S+\s+(.*?)\s+(\d{2}/\d{2}/\d{2})\s+(\d{2}/\d{2}/\d{2})"
    )

    results = []
    with pdfplumber.open(PDF_PATH) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                for line in page_text.splitlines():
                    if line.strip().startswith(room_number):
                        match = pattern.match(line.strip())
                        if match:
                            name = match.group(1)
                            arrival_date = match.group(2)
                            departure_date = match.group(3)
                            results.append({
                                "name": name,
                                "arrival_date": arrival_date,
                                "departure_date": departure_date,
                            })
                        else:
                            # fallback: just include the raw line
                            results.append({
                                "name": "",
                                "arrival_date": "",
                                "departure_date": "",
                                "raw": line
                            })

    return jsonify({"room": room_number, "results": results})

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=True)
