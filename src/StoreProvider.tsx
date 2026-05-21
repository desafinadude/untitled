import { useState, type ReactNode } from 'react';
import type { Node } from './types';
import { StoreContext } from './store';

function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

function createNode(type: 'div' | 'text' | 'image' | 'grid' | 'heading'): Node {
  const id = generateId();
  switch (type) {
    case 'div':
      return { id, type, tag: 'div', style: {}, content: '', children: [] };
    case 'grid':
      return {
        id, type, tag: 'div',
        style: { display: 'flex', flexWrap: 'wrap', gap: '16px' },
        content: '', children: [],
      };
    case 'heading':
      return {
        id, type, tag: 'h2',
        style: { fontSize: '24px', fontWeight: '700', color: '#333', fontFamily: 'sans-serif', margin: '0 0 8px 0' },
        content: 'Heading', children: [],
      };
    case 'image':
      return {
        id, type, tag: 'img',
        style: { maxWidth: '100%', height: 'auto', display: 'block' },
        content: '', children: [],
      };
    default:
      return {
        id, type: 'text', tag: 'p',
        style: { fontSize: '16px', color: '#333', fontFamily: 'sans-serif', padding: '4px 8px' },
        content: 'Text block', children: [],
      };
  }
}

function removeNodeFromTree(nodes: Node[], id: string): { nodes: Node[]; removed: Node | null } {
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id === id) {
      return { nodes: [...nodes.slice(0, i), ...nodes.slice(i + 1)], removed: nodes[i] };
    }
    const result = removeNodeFromTree(nodes[i].children, id);
    if (result.removed) {
      const updated = { ...nodes[i], children: result.nodes };
      return { nodes: [...nodes.slice(0, i), updated, ...nodes.slice(i + 1)], removed: result.removed };
    }
  }
  return { nodes, removed: null };
}

function insertNode(nodes: Node[], parentId: string | null, node: Node, index: number = 0): Node[] {
  const pid = parentId ?? 'body';
  return nodes.map((n) => {
    if (n.id === pid) {
      const copy = [...n.children];
      copy.splice(index, 0, node);
      return { ...n, children: copy };
    }
    return { ...n, children: insertNode(n.children, pid, node, index) };
  });
}

function isDescendant(nodes: Node[], ancestorId: string, candidateId: string | null): boolean {
  if (!candidateId) return false;
  for (const n of nodes) {
    if (n.id === ancestorId) {
      return n.children.some((c) => c.id === candidateId || isDescendant(n.children, c.id, candidateId));
    }
    if (isDescendant(n.children, ancestorId, candidateId)) return true;
  }
  return false;
}

function countSiblingsBefore(nodes: Node[], parentId: string | null, targetId: string): number {
  const list = parentId === null ? nodes : nodes.find((n) => n.id === parentId)?.children || [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === targetId) return i;
    const inner = countSiblingsBefore(list[i].children, list[i].id, targetId);
    if (inner >= 0) return inner;
  }
  return -1;
}

const BODY_ID = 'body';

const initialBody: Node = {
  id: BODY_ID, type: 'div', tag: 'div',
  style: { padding: '40px' },
  content: '', children: [],
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [nodes, setNodes] = useState<Node[]>([initialBody]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const addNode = (type: 'div' | 'text' | 'image' | 'grid' | 'heading') => {
    const node = createNode(type);
    setNodes((prev) =>
      prev.map((n) =>
        n.id === BODY_ID ? { ...n, children: [...n.children, node] } : n
      )
    );
    setSelectedId(node.id);
  };

  const selectNode = (id: string | null) => {
    setSelectedId(id);
  };

  const updateNodeStyle = (id: string, style: Record<string, string>) => {
    setNodes((prev) => {
      const update = (list: Node[]): Node[] =>
        list.map((n) =>
          n.id === id ? { ...n, style: { ...n.style, ...style } } : { ...n, children: update(n.children) }
        );
      return update(prev);
    });
  };

  const updateNodeContent = (id: string, content: string) => {
    setNodes((prev) => {
      const update = (list: Node[]): Node[] =>
        list.map((n) => (n.id === id ? { ...n, content } : { ...n, children: update(n.children) }));
      return update(prev);
    });
  };

  const updateNodeTag = (id: string, tag: string) => {
    setNodes((prev) => {
      const update = (list: Node[]): Node[] =>
        list.map((n) => (n.id === id ? { ...n, tag } : { ...n, children: update(n.children) }));
      return update(prev);
    });
  };

  const moveNode = (id: string, newParentId: string | null, index?: number) => {
    const resolvedParent = newParentId ?? BODY_ID;
    if (id === resolvedParent) return;
    setNodes((prev) => {
      if (isDescendant(prev, id, resolvedParent)) return prev;
      const { nodes: afterRemove, removed } = removeNodeFromTree(prev, id);
      if (!removed) return prev;
      const idx = index ?? 0;
      return insertNode(afterRemove, resolvedParent, removed, idx);
    });
  };

  const loadNodes = (newNodes: Node[]) => {
    setNodes(newNodes);
    setSelectedId(null);
  };

  const removeNode = (id: string) => {
    if (id === BODY_ID) return;
    setNodes((prev) => removeNodeFromTree(prev, id).nodes);
    if (selectedId === id) setSelectedId(null);
  };

  return (
    <StoreContext.Provider
      value={{
        nodes, selectedId, draggedId, setDraggedId,
        addNode, selectNode, updateNodeStyle, updateNodeContent,
        updateNodeTag, moveNode, removeNode, loadNodes,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
