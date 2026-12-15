import React from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
}

function renderAutoFormattedChunk(chunk: string, keyPrefix: string): React.ReactNode[] {
  const TOKEN_RE = new RegExp(
    [
      // 1. Integral with limits
      String.raw`(∫)_(?:\{([^}]+)\}|([^\s^]+))\^(?:\{([^}]+)\}|([^\s,;.)]+))`,
      // 2. Limit with subscript
      String.raw`\b(lim)_(?:\{([^}]+)\}|([^\s,;.)]+))`,
      // 3. Base + sub + sup (e.g., y_n^(h), y_n*, 3y_{n+2})
      String.raw`(?<![A-Za-z_])([A-Za-zΑ-Ωα-ωλδ])_(?:\{([^}]+)\}|([A-Za-z0-9ᵢⱼ]))(?:\^(?:\{([^}]+)\}|\(([^)]+)\)|(-?[A-Za-z0-9α-ω]+))|(\*))`,
      // 4. Base + subscript only
      String.raw`(?<![A-Za-z_])([A-Za-zΑ-Ωα-ωλδ])_(?:\{([^}]+)\}|(tikras|virš|apat|inch|[A-Za-z0-9](?![A-Za-z0-9_])))`,
      // 5. Explicit superscript
      String.raw`(?<=[A-Za-z0-9)α-ωλ])\^(?:\{([^}]+)\}|\(([^)]+)\)|(-?[A-Za-z0-9α-ω]+))`,
    ].join('|'),
    'g'
  );

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let counter = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_RE.exec(chunk)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(chunk.slice(lastIndex, match.index));
    }
    const k = `${keyPrefix}-${counter++}`;

    if (match[1]) {
      const lower = match[2] ?? match[3];
      const upper = match[4] ?? match[5];
      nodes.push(
        <span key={k} className="math-integral">
          <span className="math-integral-sym">∫</span>
          <span className="math-integral-bounds">
            <span className="math-bound-top">{upper}</span>
            <span className="math-bound-bot">{lower}</span>
          </span>
        </span>
      );
    } else if (match[6]) {
      const sub = match[7] ?? match[8];
      nodes.push(
        <span key={k} className="math-lim">
          <span>lim</span>
          <sub className="math-sub">{sub}</sub>
        </span>
      );
    } else if (match[9]) {
      const base = match[9];
      const sub = match[10] ?? match[11];
      const supBraced = match[12];
      const supParen = match[13];
      const supSimple = match[14];
      const star = match[15];
      const supText = star
        ? '*'
        : supBraced ?? (supParen ? (supParen.length <= 2 ? `(${supParen})` : supParen) : supSimple);

      nodes.push(
        <span key={k} className="math-token">
          {base}
          <span className="math-subsup">
            <sup className="math-sup">{supText}</sup>
            <sub className="math-sub">{sub}</sub>
          </span>
        </span>
      );
    } else if (match[16]) {
      const base = match[16];
      const sub = match[17] ?? match[18];
      nodes.push(
        <span key={k} className="math-token">
          {base}
          <sub className="math-sub">{sub}</sub>
        </span>
      );
    } else {
      const supText = match[19] ?? match[20] ?? match[21];
      nodes.push(
        <sup key={k} className="math-sup">
          {supText}
        </sup>
      );
    }

    lastIndex = TOKEN_RE.lastIndex;
  }

  if (lastIndex < chunk.length) {
    nodes.push(chunk.slice(lastIndex));
  }
  return nodes;
}

/**
 * Supports BOTH KaTeX ($...$ inline and $$...$$ display math for crisp fractions,
 * roots, integrals, and matrices) AND automatic clean sub/sup formatting for plain
 * mathematical notation without disturbing C++ identifiers or filenames.
 */
export const MathText: React.FC<MathTextProps> = ({ text }) => {
  if (!text) return null;

  // Split by $$...$$ or $...$ (non-greedy, ignoring escaped \$)
  const LATEX_RE = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let idx = 0;
  let m: RegExpExecArray | null;

  while ((m = LATEX_RE.exec(text)) !== null) {
    if (m.index > lastIdx) {
      parts.push(...renderAutoFormattedChunk(text.slice(lastIdx, m.index), `t-${idx++}`));
    }

    const isDisplay = m[1] !== undefined;
    const latex = (m[1] ?? m[2] ?? '').trim();
    const html = katex.renderToString(latex, {
      displayMode: isDisplay,
      throwOnError: false,
      strict: false,
    });

    parts.push(
      isDisplay ? (
        <span
          key={`k-${idx++}`}
          className="katex-display-wrap"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <span
          key={`k-${idx++}`}
          className="katex-inline-wrap"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )
    );

    lastIdx = LATEX_RE.lastIndex;
  }

  if (lastIdx < text.length) {
    parts.push(...renderAutoFormattedChunk(text.slice(lastIdx), `t-${idx++}`));
  }

  return <>{parts}</>;
};
