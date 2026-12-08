// A deliberately small, line-based highlighter for the snippets on the stack
// cards. The snippets are short and hand-written, so a single regex pass per
// line is enough — no need to ship a full grammar library for eight lines.

const KEYWORDS = new Set([
  // Java / C / TS / JS
  "public", "private", "protected", "class", "interface", "extends",
  "implements", "return", "new", "var", "let", "const", "function", "if",
  "else", "for", "while", "import", "export", "from", "type", "await", "async",
  "static", "void", "int", "long", "true", "false", "null", "this", "default",
  // Python
  "def", "in", "and", "or", "not", "None", "True", "False",
  // SQL
  "SELECT", "FROM", "JOIN", "ON", "AS", "GROUP", "BY", "ORDER", "DESC",
  "LIMIT", "WHERE", "SUM",
]);

const HASH_COMMENT_LANGS = new Set(["python", "shell", "yaml"]);
const MARKUP_LANGS = new Set(["html", "xml"]);

// Order matters: comments and strings must win over everything inside them.
const TOKEN_RE =
  /(\/\/.*$|<!--.*?-->)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(@[A-Za-z_]\w*)|(<\/?[A-Za-z][\w.-]*|(?<![=-])\/?>)|(\$[A-Za-z_]\w*)|(#[0-9a-fA-F]{3,8}\b|#include)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w-]*)/g;

/**
 * Splits one line of code into `{ text, kind }` tokens. Unmatched characters
 * (punctuation, whitespace) come through as `kind: "plain"`.
 */
export function tokenizeLine(line, lang) {
  if (HASH_COMMENT_LANGS.has(lang)) {
    const hash = line.indexOf("#");
    if (hash !== -1) {
      return [
        ...tokenizeLine(line.slice(0, hash), "plain"),
        { text: line.slice(hash), kind: "comment" },
      ];
    }
  }

  const tokens = [];
  let last = 0;
  TOKEN_RE.lastIndex = 0;

  for (let m = TOKEN_RE.exec(line); m; m = TOKEN_RE.exec(line)) {
    if (m.index > last) {
      tokens.push({ text: line.slice(last, m.index), kind: "plain" });
    }
    const [text, comment, string, annotation, tag, dollar, hex, number, word] =
      m;
    const next = line[m.index + text.length];

    let kind = "plain";
    if (comment) kind = "comment";
    else if (string) kind = "string";
    else if (annotation) kind = "annotation";
    else if (tag) kind = "tag";
    else if (dollar) kind = "annotation";
    else if (hex) kind = "number";
    else if (number) kind = "number";
    else if (word) {
      if (KEYWORDS.has(word)) kind = "keyword";
      else if (next === "(") kind = "function";
      else if (next === ":" || next === "=") kind = "property";
      // In markup, capitalised words are prose, not type names.
      else if (/^[A-Z]/.test(word) && !MARKUP_LANGS.has(lang)) kind = "type";
    }

    tokens.push({ text, kind });
    last = m.index + text.length;
  }

  if (last < line.length) {
    tokens.push({ text: line.slice(last), kind: "plain" });
  }
  return tokens;
}

/** Token colours — a soft night palette that sits well on the dark cards. */
export const TOKEN_COLORS = {
  plain: "rgba(255,255,255,0.78)",
  keyword: "#c792ea",
  string: "#c3e88d",
  number: "#f78c6c",
  comment: "rgba(255,255,255,0.35)",
  annotation: "#ffcb6b",
  tag: "#f07178",
  function: "#82aaff",
  property: "#89ddff",
  type: "#ffcb6b",
};
