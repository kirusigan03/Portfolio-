use std::collections::HashMap;
use crate::knowledge::KnowledgeIndex;

pub fn cosine_similarities(
    index: &KnowledgeIndex,
    query_vec: &HashMap<String, f64>,
    query_norm: f64,
) -> Vec<f64> {
    if query_norm <= 0.0 {
        return vec![0.0; index.documents.len()];
    }

    index
        .tfidf_vectors
        .iter()
        .enumerate()
        .map(|(idx, doc_vec)| {
            let doc_norm = index.tfidf_norms[idx];
            if doc_norm <= 0.0 {
                return 0.0;
            }
            let mut dot = 0.0;
            for (term, &q_weight) in query_vec {
                if let Some(&d_weight) = doc_vec.get(term) {
                    dot += q_weight * d_weight;
                }
            }
            dot / (query_norm * doc_norm)
        })
        .collect()
}
