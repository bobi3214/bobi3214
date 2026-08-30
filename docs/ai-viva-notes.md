# AI viva notes

## Problem and solution

Generic hospitality search does not explain which host suits a traveler. Atithi uses content-based recommendation: it compares real traveler interests, languages and trip context with real, eligible listings and hosts.

## Formula

All values are normalized between zero and one. Final match is 100 times: interest × .20 + language × .15 + destination × .20 + purpose × .10 + amenities × .10 + availability × .10 + rating × .05 + trust × .05 + history × .05. The result is clamped to 0–100. This is weighted scoring, not a claim that a machine “knows” the perfect host.

Cold start means a new user has little history. Atithi then relies on the current destination, dates, capacity, profile data, public quality and trust. Explainable AI means the UI names actual matches, such as a shared language. Sentiment analysis combines review words and rating, extracts counted themes, and withholds summaries below three reviews.

Limitations include hand-tuned weights, English-focused sentiment vocabulary, sparse data, and no collaborative behavior model. Future work may evaluate cosine similarity, KNN, collaborative or hybrid filtering, embeddings and learning-to-rank with offline metrics and privacy review.
