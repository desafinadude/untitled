import { useRef, useCallback } from 'react';
import { useStore } from '../store';
import type { Node } from '../types';

export type DeviceMode = 'desktop' | 'tablet' | 'phone';

interface ToolbarProps {
  deviceMode: DeviceMode;
  previewMode: boolean;
  onDeviceChange: (mode: DeviceMode) => void;
  onPreviewToggle: () => void;
}

function cssProp(camel: string): string {
  return camel.replace(/([A-Z])/g, '-$1').toLowerCase();
}

function camelProp(kebab: string): string {
  return kebab.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function esc(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function genId(): string {
  return Math.random().toString(36).substring(2, 10);
}

function nodeTag(node: Node): string {
  if (node.type === 'heading') return node.tag || 'h2';
  if (node.type === 'text') return node.tag || 'p';
  if (node.type === 'image') return 'div';
  return node.tag || 'div';
}

function exportHtml(nodes: Node[]): string {
  const cssClasses: string[] = [];

  function buildClass(node: Node): string {
    const cn = `e-${node.id}`;
    const keys = Object.keys(node.style);
    if (keys.length) {
      const rules = keys.map(k => `  ${cssProp(k)}: ${node.style[k]};`).join('\n');
      cssClasses.push(`.${cn} {\n${rules}\n}`);
    }
    return cn;
  }

  function toHtml(node: Node, depth: number): string {
    const indent = '  '.repeat(Math.max(1, depth));
    const cls = buildClass(node);
    const attr = Object.keys(node.style).length ? ` class="${cls}"` : '';

    if (node.tag === 'img') {
      return `${indent}<img${attr} src="${esc(node.content)}" alt="">`;
    }

    const inner: string[] = [];
    if (node.content) inner.push(esc(node.content));
    for (const c of node.children) inner.push(toHtml(c, depth + 1));

    if (!inner.length) return `${indent}<${node.tag}${attr}></${node.tag}>`;

    return `${indent}<${node.tag}${attr}>\n${inner.join('\n')}\n${indent}</${node.tag}>`;
  }

  const root = nodes[0];
  if (!root) return '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Exported Page</title>\n</head>\n<body>\n</body>\n</html>';

  const bodyContent = toHtml(root, 1);
  const styleTag = cssClasses.length
    ? `\n  <style>\n${cssClasses.join('\n\n')}\n  </style>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Exported Page</title>${styleTag}
</head>
<body>
${bodyContent}
</body>
</html>`;
}

function importHtml(html: string): Node[] {
  const doc = new DOMParser().parseFromString(html, 'text/html');

  const cssMap: Record<string, Record<string, string>> = {};
  const styleEl = doc.querySelector('style');
  if (styleEl) {
    const ruleRe = /\.([a-zA-Z0-9_-]+)\s*\{([^}]+)\}/g;
    let m: RegExpExecArray | null;
    while ((m = ruleRe.exec(styleEl.textContent || '')) !== null) {
      const style: Record<string, string> = {};
      m[2].split(';').forEach(part => {
        const ci = part.indexOf(':');
        if (ci > 0) {
          const k = part.substring(0, ci).trim();
          const v = part.substring(ci + 1).trim();
          if (k && v) style[camelProp(k)] = v;
        }
      });
      cssMap[m[1]] = style;
    }
  }

  function domToNode(el: Element): Node {
    const tag = el.tagName.toLowerCase();
    const cls = el.getAttribute('class') || '';
    const style = cssMap[cls] || {};

    let type: Node['type'] = 'div';
    if (tag === 'img') type = 'image';
    else if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) type = 'heading';
    else if (['p', 'span', 'a', 'label', 'strong', 'em'].includes(tag)) type = 'text';

    const content = tag === 'img' ? (el.getAttribute('src') || '') : (el.textContent || '');

    const node: Node = {
      id: genId(), type, tag,
      style,
      content: content.trim(),
      children: [],
    };

    for (const child of Array.from(el.children)) {
      node.children.push(domToNode(child));
    }

    return node;
  }

  const bodyNode: Node = {
    id: 'body', type: 'div', tag: 'div',
    style: {}, content: '', children: [],
  };

  for (const child of Array.from(doc.body.children)) {
    bodyNode.children.push(domToNode(child));
  }

  return [bodyNode];
}

export function Toolbar({ deviceMode, previewMode, onDeviceChange, onPreviewToggle }: ToolbarProps) {
  const { nodes, loadNodes } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = useCallback(() => {
    const html = exportHtml(nodes);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'page.html';
    a.click();
    URL.revokeObjectURL(url);
  }, [nodes]);

  const handleImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      if (!text) return;
      try {
        const trimmed = text.trim();
        if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
          const data = JSON.parse(trimmed);
          if (Array.isArray(data)) loadNodes(data);
        } else if (trimmed.startsWith('<!') || trimmed.startsWith('<html')) {
          loadNodes(importHtml(text));
        }
      } catch (err) {
        console.error('Import failed:', err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }, [loadNodes]);

  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={handleImport} title="Import page data">
          <span className="toolbar-icon">↑</span> Import
        </button>
        <button className="toolbar-btn" onClick={handleExport} title="Export page data">
          <span className="toolbar-icon">↓</span> Export
        </button>
      </div>
      <div className="toolbar-divider" />
      <div className="toolbar-group">
        <button
          className={`toolbar-btn${previewMode ? ' active' : ''}`}
          onClick={onPreviewToggle}
          title="Toggle preview mode"
        >
          <span className="toolbar-icon">◉</span> Preview
        </button>
      </div>
      <div className="toolbar-divider" />
      <div className="toolbar-group">
        <button
          className={`toolbar-btn${deviceMode === 'desktop' ? ' active' : ''}`}
          onClick={() => onDeviceChange('desktop')}
          title="Desktop view"
        >
          <span className="toolbar-icon">▣</span> Desktop
        </button>
        <button
          className={`toolbar-btn${deviceMode === 'tablet' ? ' active' : ''}`}
          onClick={() => onDeviceChange('tablet')}
          title="Tablet view"
        >
          <span className="toolbar-icon">▯</span> Tablet
        </button>
        <button
          className={`toolbar-btn${deviceMode === 'phone' ? ' active' : ''}`}
          onClick={() => onDeviceChange('phone')}
          title="Phone view"
        >
          <span className="toolbar-icon">◱</span> Phone
        </button>
      </div>
      <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleFileChange} />
    </div>
  );
}
