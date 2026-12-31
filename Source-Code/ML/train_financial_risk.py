
import pandas as pd
import os
import joblib

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

# 1. Load Dataset
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
dataset_path = os.path.join(BASE_DIR, "datasets", "financial_risk.csv")

df = pd.read_csv(dataset_path)

print("Dataset Loaded Successfully!")
print(df)
print("\nRisk Level Distribution:")
print(df["Risk_Level"].value_counts())

# 2. Select Features and Target
X = df.drop("Risk_Level", axis=1)
y = df["Risk_Level"]

# 3. Split Dataset
# Small dataset: stratified split may fail with only 10 records.
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

# 4. Create Random Forest Model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42,
    class_weight="balanced"
)

# 5. Train Model
model.fit(X_train, y_train)

# 6. Predict
y_pred = model.predict(X_test)

# 7. Evaluate Model
accuracy = accuracy_score(y_test, y_pred)

print("\nModel Training Completed!")
print("Test Accuracy:", accuracy)

print("\nClassification Report:")
print(
    classification_report(
        y_test,
        y_pred,
        zero_division=0
    )
)

# 8. Save Model
model_dir = os.path.join(BASE_DIR, "models")
os.makedirs(model_dir, exist_ok=True)

model_path = os.path.join(
    model_dir,
    "financial_risk_model.pkl"
)

joblib.dump(model, model_path)

print("\nModel Saved Successfully!")
print("Saved at:", model_path)
