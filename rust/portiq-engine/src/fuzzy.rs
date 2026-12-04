/// Computes Levenshtein edit distance between two ASCII/UTF-8 strings using O(min(m, n)) space.
pub fn levenshtein_distance(a: &str, b: &str) -> usize {
    if a == b {
        return 0;
    }
    let a_chars: Vec<char> = a.chars().collect();
    let b_chars: Vec<char> = b.chars().collect();
    if a_chars.is_empty() {
        return b_chars.len();
    }
    if b_chars.is_empty() {
        return a_chars.len();
    }

    let mut prev: Vec<usize> = (0..=b_chars.len()).collect();
    let mut curr = vec![0usize; b_chars.len() + 1];

    for (i, &ca) in a_chars.iter().enumerate() {
        curr[0] = i + 1;
        for (j, &cb) in b_chars.iter().enumerate() {
            let cost = usize::from(ca != cb);
            curr[j + 1] = (prev[j + 1] + 1)
                .min(curr[j] + 1)
                .min(prev[j] + cost);
        }
        std::mem::swap(&mut prev, &mut curr);
    }

    prev[b_chars.len()]
}

/// Finds the closest canonical term within an adaptive edit distance threshold.
pub fn fuzzy_match<'a>(token: &str, candidates: &[&'a str]) -> Option<&'a str> {
    let len = token.chars().count();
    if len < 4 {
        return None;
    }
    let max_dist = if len >= 8 { 2 } else { 1 };
    let mut best: Option<(&'a str, usize)> = None;

    for &cand in candidates {
        let clen = cand.chars().count();
        if clen.abs_diff(len) > max_dist {
            continue;
        }
        let dist = levenshtein_distance(token, cand);
        if dist > 0 && dist <= max_dist {
            match best {
                Some((_, best_dist)) if dist < best_dist => best = Some((cand, dist)),
                None => best = Some((cand, dist)),
                _ => {}
            }
        }
    }

    best.map(|(cand, _)| cand)
}
