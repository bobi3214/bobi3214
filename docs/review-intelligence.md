# Review intelligence

Atithi analyzes only published, non-deleted reviews connected to completed trips (maximum 100 recent records). Private feedback is never selected.

The local algorithm tokenizes comments, applies transparent positive/negative lexicons with basic negation, and combines text (65%) with normalized 1–5 rating (35%). With no text, rating supplies the signal. Contradictory rating and text are damped. Scores above 0.2 are positive, below -0.2 negative, otherwise neutral.

Theme dictionaries count hospitality, cleanliness, local guidance, views, food, comfort, transport, noise, safety, location and culture. A prose aggregate appears only with at least three eligible reviews; otherwise the UI explicitly reports insufficient evidence. Results are calculated on demand and not persisted or globally cached, avoiding stale or fabricated summaries.

This is explainable keyword-based sentiment, not nuanced linguistic or cultural understanding. It treats prompt-injection-looking text only as review data. Future providers must validate outputs and may never control moderation decisions.
