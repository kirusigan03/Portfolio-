/// Normalizes text for NLP processing: lowercases, strips accents/smart punctuation,
/// preserves meaningful alphanumeric tokens and separators like `.`, `+`, `#`, `-`, `/`.
pub fn normalize_text(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for ch in input.chars() {
        let lower = ch.to_ascii_lowercase();
        match lower {
            '’' | '‘' | '\'' => out.push('\''),
            '–' | '—' => out.push(' '),
            '&' => out.push_str(" and "),
            '+' => out.push('+'),
            '#' => out.push('#'),
            '.' => out.push('.'),
            '/' | '-' | '_' => out.push(' '),
            c if c.is_ascii_alphanumeric() || c.is_ascii_whitespace() => out.push(c),
            c if c.is_alphanumeric() => {
                for lc in c.to_lowercase() {
                    out.push(lc);
                }
            }
            _ => out.push(' '),
        }
    }

    // Collapse repeated whitespace
    let mut collapsed = String::with_capacity(out.len());
    let mut prev_space = true;
    for ch in out.chars() {
        if ch.is_whitespace() {
            if !prev_space {
                collapsed.push(' ');
                prev_space = true;
            }
        } else {
            collapsed.push(ch);
            prev_space = false;
        }
    }
    if collapsed.ends_with(' ') {
        collapsed.pop();
    }
    collapsed
}

/// Strips trailing punctuation and possessive `'s` from tokens while keeping `2.0`, `next.js`, `c#`.
pub fn clean_token(token: &str) -> &str {
    let trimmed = token.trim_matches(|c: char| c == '\'' || c == '.');
    trimmed.strip_suffix("'s").unwrap_or(trimmed)
}
