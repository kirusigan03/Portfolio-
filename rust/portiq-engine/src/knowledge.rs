use std::collections::HashMap;
use crate::synonyms::resolve_tokens;
use crate::tokenizer::tokenize_and_filter;
use crate::types::{KnowledgeBase, KnowledgeDocument};

pub struct KnowledgeIndex {
    pub documents: Vec<KnowledgeDocument>,
    pub doc_tokens: Vec<Vec<String>>,
    pub doc_term_freqs: Vec<HashMap<String, usize>>,
    pub doc_lengths: Vec<usize>,
    pub avg_doc_length: f64,
    pub idf: HashMap<String, f64>,
    pub tfidf_vectors: Vec<HashMap<String, f64>>,
    pub tfidf_norms: Vec<f64>,
}

impl KnowledgeIndex {
    pub fn build(kb: KnowledgeBase) -> Self {
        let n = kb.documents.len();
        let mut doc_tokens = Vec::with_capacity(n);
        let mut doc_term_freqs = Vec::with_capacity(n);
        let mut doc_lengths = Vec::with_capacity(n);
        let mut doc_freq: HashMap<String, usize> = HashMap::new();

        for doc in &kb.documents {
            let combined = format!(
                "{} {} {} {}",
                doc.title,
                doc.title, // boost title terms slightly in term frequency
                doc.keywords.join(" "),
                doc.content
            );
            let (_, filtered) = tokenize_and_filter(&combined);
            let (expanded, _) = resolve_tokens(&filtered, &combined.to_ascii_lowercase());

            let mut tf: HashMap<String, usize> = HashMap::new();
            for tok in &expanded {
                *tf.entry(tok.clone()).or_insert(0) += 1;
            }
            for term in tf.keys() {
                *doc_freq.entry(term.clone()).or_insert(0) += 1;
            }

            doc_lengths.push(expanded.len());
            doc_tokens.push(expanded);
            doc_term_freqs.push(tf);
        }

        let total_len: usize = doc_lengths.iter().sum();
        let avg_doc_length = if n > 0 { total_len as f64 / n as f64 } else { 1.0 };

        let mut idf = HashMap::with_capacity(doc_freq.len());
        let n_f = n as f64;
        for (term, df) in doc_freq {
            let df_f = df as f64;
            let val = ((n_f - df_f + 0.5) / (df_f + 0.5) + 1.0).ln();
            idf.insert(term, val.max(0.01));
        }

        let mut tfidf_vectors = Vec::with_capacity(n);
        let mut tfidf_norms = Vec::with_capacity(n);

        for tf in &doc_term_freqs {
            let mut vec = HashMap::with_capacity(tf.len());
            let mut norm_sq = 0.0;
            for (term, &count) in tf {
                let term_idf = idf.get(term).copied().unwrap_or(1.0);
                let weight = (1.0 + (count as f64).ln()) * term_idf;
                norm_sq += weight * weight;
                vec.insert(term.clone(), weight);
            }
            tfidf_vectors.push(vec);
            tfidf_norms.push(norm_sq.sqrt());
        }

        Self {
            documents: kb.documents,
            doc_tokens,
            doc_term_freqs,
            doc_lengths,
            avg_doc_length,
            idf,
            tfidf_vectors,
            tfidf_norms,
        }
    }
}
