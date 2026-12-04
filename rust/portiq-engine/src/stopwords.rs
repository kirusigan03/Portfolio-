use std::collections::HashSet;

/// Returns true if the token is a filler stop-word that does NOT carry intent or negation.
/// Words like "not", "no", "without", "only", "what", "how", "why", "who", "which", "where"
/// are intentionally preserved for intent classification and query semantics.
pub fn is_stopword(token: &str) -> bool {
    // Keep short technical tokens like "c", "go", "ai", "ui", "cv", "it"
    match token {
        "a" | "an" | "the" | "is" | "am" | "are" | "was" | "were" | "be" | "been" | "being"
        | "do" | "does" | "did" | "have" | "has" | "had" | "can" | "could" | "will" | "would"
        | "should" | "may" | "might" | "must" | "i" | "me" | "my" | "mine" | "you" | "your"
        | "yours" | "he" | "she" | "it" | "its" | "we" | "our" | "they" | "their" | "them"
        | "this" | "that" | "these" | "those" | "of" | "in" | "on" | "at" | "to" | "for"
        | "with" | "by" | "from" | "as" | "into" | "about" | "than" | "then" | "so" | "if"
        | "or" | "and" | "but" | "please" | "tell" | "give" | "show" | "explain" | "describe"
        | "know" | "some" | "any" | "all" | "more" | "very" | "much" | "really" | "there"
        | "here" | "also" | "well" | "used" | "using" | "use" => true,
        _ => false,
    }
}

pub fn filter_stopwords(tokens: &[String]) -> Vec<String> {
    let mut seen = HashSet::new();
    let mut filtered = Vec::with_capacity(tokens.len());
    for tok in tokens {
        if !is_stopword(tok) && !tok.is_empty() {
            filtered.push(tok.clone());
            seen.insert(tok.as_str());
        }
    }
    filtered
}
