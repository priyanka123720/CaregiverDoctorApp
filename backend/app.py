from flask import Flask
from flask_cors import CORS
from api import *


app = Flask(__name__)
CORS(app)

@app.route("/")
def home():
    return {"message": "Elderly Healthcare Backend is Running ✅"}

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
