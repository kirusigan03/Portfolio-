use crate::normalizer::{clean_token, normalize_text};
use crate::stopwords::filter_stopwords;

pub fn tokenize(text: &str) -> Vec<String> {
    let normalized = normalize_text(text);
    normalized
        .split_whitespace()
        .map(clean_token)
        .filter(|t| !t.is_empty())
        .map(|t| t.to_string())
        .collect()
}

pub fn tokenize_and_filter(text: &str) -> (Vec<String>, Vec<String>) {
    let raw_tokens = tokenize(text);
    let keywords = filter_stopwords(&raw_tokens);
    (raw_tokens, keywords)
}
