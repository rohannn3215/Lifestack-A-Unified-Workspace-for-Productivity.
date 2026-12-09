export type TokenType =
  | 'plain'
  | 'keyword'
  | 'type'
  | 'annotation'
  | 'string'
  | 'comment'
  | 'number'
  | 'punctuation';

export interface CodeToken {
  text: string;
  type: TokenType;
}

const COMMON_KEYWORDS = new Set([
  'abstract', 'as', 'async', 'await', 'boolean', 'break', 'byte', 'case', 'catch', 'char',
  'class', 'const', 'continue', 'default', 'defer', 'delete', 'do', 'double', 'elif', 'else',
  'enum', 'except', 'export', 'extends', 'false', 'final', 'finally', 'float', 'for', 'from',
  'fun', 'function', 'go', 'if', 'implements', 'import', 'in', 'instanceof', 'int', 'interface',
  'is', 'lambda', 'let', 'long', 'match', 'mut', 'namespace', 'native', 'new', 'none', 'null',
  'nullptr', 'object', 'override', 'package', 'pass', 'private', 'protected', 'pub', 'public',
  'raise', 'record', 'return', 'sealed', 'select', 'short', 'static', 'struct', 'super', 'switch',
  'synchronized', 'this', 'throw', 'throws', 'trait', 'transient', 'true', 'try', 'type', 'typeof',
  'undefined', 'using', 'val', 'var', 'void', 'volatile', 'where', 'while', 'with', 'yield',
  // SQL keywords (case-insensitive check handled separately for sql)
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'ON', 'GROUP', 'BY', 'ORDER',
  'ASC', 'DESC', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'ALTER',
  'DROP', 'AS', 'AND', 'OR', 'NOT', 'NULL', 'COUNT', 'SUM', 'CASE', 'WHEN', 'THEN', 'END', 'LIMIT'
]);

const BUILTIN_TYPES = new Set([
  'String', 'Integer', 'Long', 'Double', 'Float', 'Boolean', 'Character', 'Byte', 'Short',
  'Object', 'System', 'Math', 'List', 'ArrayList', 'Map', 'HashMap', 'LinkedHashMap', 'Set',
  'HashSet', 'Optional', 'Stream', 'Arrays', 'Collections', 'Exception', 'RuntimeException',
  'Thread', 'Runnable', 'UUID', 'LocalDate', 'LocalDateTime', 'Instant', 'BigDecimal', 'Console',
  'Promise', 'Array', 'Record', 'Partial', 'Number', 'Error', 'Date', 'RegExp', 'JSON', 'str', 'dict', 'list'
]);

/**
 * Tokenizes source code into per-line semantic tokens without mutating spacing or indentation.
 */
export function highlightCodeLines(code: string, language: string): CodeToken[][] {
  const normalized = (code || '').replace(/\r\n/g, '\n');
  const lang = (language || 'plaintext').toLowerCase();
  const lines = normalized.split('\n');

  if (lang === 'plaintext') {
    return lines.map((line) => (line ? [{ text: line, type: 'plain' }] : []));
  }

  const result: CodeToken[][] = [];
  let inBlockComment = false;

  for (const line of lines) {
    const tokens: CodeToken[] = [];
    let i = 0;

    while (i < line.length) {
      if (inBlockComment) {
        const endIdx = line.indexOf('*/', i);
        if (endIdx === -1) {
          tokens.push({ text: line.slice(i), type: 'comment' });
          i = line.length;
        } else {
          tokens.push({ text: line.slice(i, endIdx + 2), type: 'comment' });
          i = endIdx + 2;
          inBlockComment = false;
        }
        continue;
      }

      const ch = line[i];
      const next = line[i + 1] ?? '';

      // Line comments (//, --, or # for python/yaml/shell)
      if (
        (ch === '/' && next === '/') ||
        (lang === 'sql' && ch === '-' && next === '-') ||
        ((lang === 'python' || lang === 'yaml' || lang === 'shell') && ch === '#')
      ) {
        tokens.push({ text: line.slice(i), type: 'comment' });
        break;
      }

      // Block comment start /*
      if (ch === '/' && next === '*') {
        inBlockComment = true;
        const endIdx = line.indexOf('*/', i + 2);
        if (endIdx === -1) {
          tokens.push({ text: line.slice(i), type: 'comment' });
          i = line.length;
        } else {
          tokens.push({ text: line.slice(i, endIdx + 2), type: 'comment' });
          i = endIdx + 2;
          inBlockComment = false;
        }
        continue;
      }

      // Whitespace chunk
      if (ch === ' ' || ch === '\t') {
        let j = i + 1;
        while (j < line.length && (line[j] === ' ' || line[j] === '\t')) j++;
        tokens.push({ text: line.slice(i, j), type: 'plain' });
        i = j;
        continue;
      }

      // String / char literals ("...", '...', `...`)
      if (ch === '"' || ch === "'" || ch === '`') {
        const quote = ch;
        let j = i + 1;
        while (j < line.length) {
          if (line[j] === '\\' && j + 1 < line.length) {
            j += 2;
            continue;
          }
          if (line[j] === quote) {
            j++;
            break;
          }
          j++;
        }
        tokens.push({ text: line.slice(i, j), type: 'string' });
        i = j;
        continue;
      }

      // Annotations / decorators (@Override, @Component, etc.)
      if (ch === '@' && /[A-Za-z_]/.test(next)) {
        let j = i + 1;
        while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
        tokens.push({ text: line.slice(i, j), type: 'annotation' });
        i = j;
        continue;
      }

      // Numbers
      if (/[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < line.length && /[0-9._xXa-fA-FLl]/.test(line[j])) j++;
        tokens.push({ text: line.slice(i, j), type: 'number' });
        i = j;
        continue;
      }

      // Identifiers, keywords & types
      if (/[A-Za-z_$]/.test(ch)) {
        let j = i + 1;
        while (j < line.length && /[A-Za-z0-9_$]/.test(line[j])) j++;
        const word = line.slice(i, j);
        const upperWord = word.toUpperCase();
        if (COMMON_KEYWORDS.has(word) || (lang === 'sql' && COMMON_KEYWORDS.has(upperWord))) {
          tokens.push({ text: word, type: 'keyword' });
        } else if (BUILTIN_TYPES.has(word) || /^[A-Z][A-Za-z0-9_]*$/.test(word)) {
          tokens.push({ text: word, type: 'type' });
        } else {
          tokens.push({ text: word, type: 'plain' });
        }
        i = j;
        continue;
      }

      // Punctuation & operators
      if (/[{}()[\].,:;+\-*/%=!<>&|^~?]/.test(ch)) {
        tokens.push({ text: ch, type: 'punctuation' });
        i++;
        continue;
      }

      tokens.push({ text: ch, type: 'plain' });
      i++;
    }

    result.push(tokens);
  }

  return result;
}
