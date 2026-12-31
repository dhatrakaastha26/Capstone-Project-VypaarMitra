
import os
import joblib
import pandas as pd

# Load trained model
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(
    BASE_DIR, "models", "financial_risk_model.pkl"
)

model = joblib.load(model_path)

# New financial data
new_data = pd.DataFrame([{
    "Monthly_Income": 50000,
    "Monthly_Expenses": 20000,
    "Savings": 15000,
    "Loan_Amount": 10000,
    "Debt_Ratio": 0.20,
    "Profit": 30000
}])

# Predict risk level
prediction = model.predict(new_data)

print("Financial Risk Prediction:", prediction[0])
