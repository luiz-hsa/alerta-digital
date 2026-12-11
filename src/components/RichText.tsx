import type { ReactNode } from 'react';

/**
 * Mostra o texto do assistente com um pouco de formatação (negrito e listas),
 * sem usar HTML cru: tudo vira elementos React, então não há risco de injeção.
 */

const LIST_ITEM = /^\s*(?:[-•*]|\d+[.)])\s+(.*)$/;
const ORDERED_ITEM = /^\s*\d+[.)]\s+/;

function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part.replace(/\*\*/g, '');
  });
}

type Block = { type: 'p'; text: string } | { type: 'ul' | 'ol'; items: string[] };

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  const lines = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    // Títulos em markdown (# ...) viram texto normal em negrito.
    .map((line) => line.replace(/^\s{0,3}#{1,6}\s+(.*)$/, '**$1**'));

  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: 'p', text: paragraph.join(' ') });
      paragraph = [];
    }
  };

  for (const line of lines) {
    const item = line.match(LIST_ITEM);
    if (item) {
      flush();
      const type = ORDERED_ITEM.test(line) ? 'ol' : 'ul';
      const last = blocks[blocks.length - 1];
      if (last && last.type === type) {
        last.items.push(item[1]);
      } else {
        blocks.push({ type, items: [item[1]] });
      }
    } else if (line.trim() === '') {
      flush();
    } else {
      paragraph.push(line.trim());
    }
  }
  flush();
  return blocks;
}

export default function RichText({ text }: { text: string }) {
  const blocks = parseBlocks(text);
  return (
    <div className="space-y-2">
      {blocks.map((block, index) => {
        if (block.type === 'p') {
          return <p key={index}>{renderInline(block.text)}</p>;
        }
        const Tag = block.type;
        return (
          <Tag key={index} className={`${block.type === 'ul' ? 'list-disc' : 'list-decimal'} space-y-1 pl-5`}>
            {block.items.map((item, i) => (
              <li key={i}>{renderInline(item)}</li>
            ))}
          </Tag>
        );
      })}
    </div>
  );
}
