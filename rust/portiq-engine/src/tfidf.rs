use std::collections::HashMap;
use crate::knowledge::KnowledgeIndex;

pub fn build_query_tfidf(
    index: &KnowledgeIndex,
    query_terms: &[String],
) -> (HashMap<String, f64>, f64) {
    let mut tf: HashMap<String, usize> = HashMap::new();
    for term in query_terms {
        *tf.entry(term.clone()).or_insert(0) += 1;
    }

    let mut vec = HashMap::with_capacity(tf.len());
    let mut norm_sq = 0.0;
    for (term, count) in tf {
        let idf = index.idf.get(&term).copied().unwrap_or(1.0);
        let w = (1.0 + (count as f64).ln()) * idf;
        norm_sq += w * w;
        vec.insert(term, w);
    }

    (vec, norm_sq.sqrt())
}
