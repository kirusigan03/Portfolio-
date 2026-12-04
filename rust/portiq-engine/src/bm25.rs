use crate::knowledge::KnowledgeIndex;

const K1: f64 = 1.5;
const B: f64 = 0.75;

pub fn score_bm25(index: &KnowledgeIndex, query_terms: &[String]) -> Vec<f64> {
    let n = index.documents.len();
    let mut scores = vec![0.0; n];
    let avg_dl = index.avg_doc_length.max(1.0);

    for (doc_idx, tf_map) in index.doc_term_freqs.iter().enumerate() {
        let dl = index.doc_lengths[doc_idx] as f64;
        let mut total = 0.0;

        for term in query_terms {
            if let Some(&freq) = tf_map.get(term) {
                let idf = index.idf.get(term).copied().unwrap_or(0.5);
                let tf = freq as f64;
                let denom = tf + K1 * (1.0 - B + B * (dl / avg_dl));
                total += idf * ((tf * (K1 + 1.0)) / denom);
            }
        }
        scores[doc_idx] = total;
    }

    scores
}
