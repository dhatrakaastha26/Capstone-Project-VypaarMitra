
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


class BusinessRecommendation:

    def __init__(self, dataset_path):

        self.dataset_path = dataset_path

        self.data = pd.read_csv(dataset_path)

        self.data = self.data.fillna("")

        print("Business recommendation dataset loaded successfully!")

    def prepare_business_data(self):

        self.data["business_features"] = (
            self.data["entrepreneur_type"].astype(str) + " " +
            self.data["skills"].astype(str) + " " +
            self.data["interests"].astype(str) + " " +
            self.data["location_type"].astype(str) + " " +
            self.data["business_category"].astype(str) + " " +
            self.data["main_challenge"].astype(str)
        )

        self.vectorizer = TfidfVectorizer()

        self.feature_matrix = self.vectorizer.fit_transform(
            self.data["business_features"]
        )

        print("Business data prepared successfully!")

    def recommend_business(self, entrepreneur_details):

        entrepreneur_type = entrepreneur_details.get(
            "entrepreneur_type", ""
        )

        # Filter records by entrepreneur type
        filtered_data = self.data[
            self.data["entrepreneur_type"].str.lower()
            == entrepreneur_type.lower()
        ].copy()

        # For existing entrepreneurs, match current business category
        if entrepreneur_type.lower() == "existing":

            business_category = entrepreneur_details.get(
                "business_category", ""
            )

            filtered_data = filtered_data[
                filtered_data["business_category"].str.lower()
                == business_category.lower()
            ]

        if filtered_data.empty:
            return []

        # Prepare user input
        query = " ".join(
            str(value)
            for value in entrepreneur_details.values()
            if value is not None
        )

        query_vector = self.vectorizer.transform([query])

        filtered_matrix = self.vectorizer.transform(
            filtered_data["business_features"]
        )

        # Calculate text similarity
        similarity_scores = cosine_similarity(
            query_vector, filtered_matrix
        ).flatten()

        top_indices = similarity_scores.argsort()[::-1]

        recommendations = []

        # Generate top recommendations
        for index in top_indices:

            row = filtered_data.iloc[index]

            recommendation = row["recommendation"]

            if not recommendation:
                recommendation = row["business_category"]

            recommendations.append({

                "business_category": row["business_category"],

                "recommendation": recommendation,

                "similarity_score": round(
                    float(similarity_scores[index]) * 100, 2
                )

            })

            if len(recommendations) == 3:
                break

        return recommendations
