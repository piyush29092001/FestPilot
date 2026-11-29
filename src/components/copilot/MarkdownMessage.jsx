import React from 'react';

/**
 * Lightweight, zero-dependency Markdown parser and renderer
 * Supports headers, bold, italics, inline code, fenced code blocks,
 * unordered and ordered lists, and markdown tables.
 */
export default function MarkdownMessage({ content, isUser = false }) {
  if (!content) return null;

  if (isUser) {
    return <p className="text-xs leading-relaxed whitespace-pre-wrap">{content}</p>;
  }

  // Parse lines into blocks (paragraphs, lists, tables, code blocks)
  const lines = content.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Check for Table: starts with | and contains |
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      elements.push(renderTable(tableLines, elements.length));
      continue;
    }

    // Check for Headers
    if (line.startsWith('### ')) {
      elements.push(
        <h4 key={elements.length} className="text-xs font-bold text-slate-900 mt-2.5 mb-1 flex items-center gap-1.5">
          {formatInline(line.slice(4))}
        </h4>
      );
      i++;
      continue;
    } else if (line.startsWith('## ')) {
      elements.push(
        <h3 key={elements.length} className="text-sm font-bold text-slate-900 mt-3 mb-1.5">
          {formatInline(line.slice(3))}
        </h3>
      );
      i++;
      continue;
    }

    // Check for List item (- or *)
    if (/^\s*[-*]\s+/.test(line)) {
      const listItems = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const text = lines[i].replace(/^\s*[-*]\s+/, '');
        listItems.push(text);
        i++;
      }
      elements.push(
        <ul key={elements.length} className="my-1.5 space-y-1 pl-4 list-disc text-slate-700 text-xs">
          {listItems.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {formatInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Check for Numbered List (1. )
    if (/^\s*\d+\.\s+/.test(line)) {
      const listItems = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const text = lines[i].replace(/^\s*\d+\.\s+/, '');
        listItems.push(text);
        i++;
      }
      elements.push(
        <ol key={elements.length} className="my-1.5 space-y-1 pl-4 list-decimal text-slate-700 text-xs">
          {listItems.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {formatInline(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Normal paragraph
    elements.push(
      <p key={elements.length} className="my-1 leading-relaxed text-slate-800 text-xs">
        {formatInline(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-1">{elements}</div>;
}

/**
 * Format inline tokens: **bold**, *italic*, `code`
 */
function formatInline(text) {
  if (!text) return text;

  // Split by inline code, bold, italic
  const parts = [];
  let remaining = text;
  let keyIdx = 0;

  // Regex to match `code` or **bold** or *italic*
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let match;
  let lastIndex = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code key={keyIdx++} className="font-mono text-[11px] bg-slate-200/70 text-indigo-700 px-1 py-0.5 rounded border border-slate-300/60 font-semibold">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={keyIdx++} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={keyIdx++} className="italic text-slate-700">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}

/**
 * Render Markdown Table to clean styled HTML Table
 */
function renderTable(tableLines, key) {
  if (tableLines.length < 2) return null;

  const parseRow = (line) =>
    line
      .slice(1, -1)
      .split('|')
      .map(cell => cell.trim());

  const headers = parseRow(tableLines[0]);
  // Line 1 is usually separator (| :--- | :---: |)
  const rows = tableLines.slice(2).map(parseRow);

  return (
    <div key={key} className="my-2.5 overflow-x-auto rounded-lg border border-slate-200 shadow-sm bg-white">
      <table className="w-full text-left border-collapse text-[11px]">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
            {headers.map((h, idx) => (
              <th key={idx} className="py-2 px-2.5">
                {formatInline(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-normal">
          {rows.map((row, rIdx) => (
            <tr key={rIdx} className="hover:bg-slate-50/70 transition-colors">
              {row.map((cell, cIdx) => (
                <td key={cIdx} className="py-1.5 px-2.5 text-slate-700">
                  {formatInline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
