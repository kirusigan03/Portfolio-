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

/// Collapses consecutive repeated characters (e.g. "possistents" -> "posistents")
/// so doubled-letter typos match canonical vocabulary cleanly.
fn squeeze_repeats(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    let mut prev: Option<char> = None;
    for ch in s.chars() {
        if prev != Some(ch) {
            out.push(ch);
            prev = Some(ch);
        }
    }
    out
}

/// Finds the closest canonical term within an adaptive edit distance threshold.
pub fn fuzzy_match<'a>(token: &str, candidates: &[&'a str]) -> Option<&'a str> {
    let len = token.chars().count();
    if len < 4 {
        return None;
    }
    let squeezed = squeeze_repeats(token);
    let max_dist = if len >= 8 { 2 } else { 1 };
    let mut best: Option<(&'a str, usize)> = None;

    for &cand in candidates {
        let clen = cand.chars().count();
        let cand_squeezed = squeeze_repeats(cand);

        // Allow edit distance up to 2 (or 3 on squeezed 8+ char tokens sharing a 3-char prefix)
        let dist_raw = if clen.abs_diff(len) <= max_dist {
            levenshtein_distance(token, cand)
        } else {
            usize::MAX
        };
        let dist_sq = if cand_squeezed.chars().count().abs_diff(squeezed.chars().count()) <= 3 {
            levenshtein_distance(&squeezed, &cand_squeezed)
        } else {
            usize::MAX
        };

        let same_prefix3 = token.chars().take(3).eq(cand.chars().take(3));
        let effective_max = if squeezed.chars().count() >= 8 && same_prefix3 {
            3
        } else {
            max_dist
        };

        let dist = dist_raw.min(dist_sq);
        if dist <= effective_max && token != cand {
            match best {
                Some((_, best_dist)) if dist < best_dist => best = Some((cand, dist)),
                None => best = Some((cand, dist)),
                _ => {}
            }
        }
    }

    best.map(|(cand, _)| cand)
}
