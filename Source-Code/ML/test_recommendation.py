from src.recommendation_model import BusinessRecommendation

model = BusinessRecommendation("datasets/business_recommendations.csv")

model.prepare_business_data()

# Test new entrepreneur
entrepreneur = {
    "entrepreneur_type": "New",
    "budget": 50000,
    "skills": "Cooking",
    "interests": "Food",
    "location_type": "Rural"
}

results = model.recommend_business(entrepreneur)

print("\nNew Business Recommendations:")

for result in results:
    print(result)