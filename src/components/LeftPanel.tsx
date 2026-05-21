import { useState, useCallback } from 'react';
import { useStore } from '../store';
import type { Node } from '../types';

interface DropState {
  targetId: string;
  position: 'before' | 'inside' | 'after';
}

function getNodeIndex(siblings: Node[], id: string): number {
  return siblings.findIndex((n) => n.id === id);
}

function findParent(nodes: Node[], childId: string): { parent: Node[]; parentId: string | null } | null {
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id === childId) return { parent: nodes, parentId: null };
    if (nodes[i].children.some((c) => c.id === childId)) return { parent: nodes[i].children, parentId: nodes[i].id };
    const found = findParent(nodes[i].children, childId);
    if (found) return found;
  }
  return null;
}

function TreeNode({ node, depth = 0, isRoot = false }: { node: Node; depth?: number; isRoot?: boolean }) {
  const { selectNode, selectedId, draggedId, setDraggedId, moveNode } = useStore();
  const [dropState, setDropState] = useState<DropState | null>(null);
  const isSelected = selectedId === node.id;
  const isSelf = draggedId === node.id;

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    e.dataTransfer.setData('text/plain', node.id);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedId(node.id);
  };

  const resolveDropPosition = (e: React.DragEvent, el: HTMLElement): DropState['position'] => {
    const rect = el.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const h = rect.height;
    if (y < h * 0.25) return 'before';
    if (y > h * 0.75) return 'after';
    return 'inside';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const isMove = e.dataTransfer.types.includes('text/plain');
    e.dataTransfer.dropEffect = isMove ? 'move' : 'copy';
    if (isSelf) return;
    const pos = resolveDropPosition(e, e.currentTarget as HTMLElement);
    setDropState({ targetId: node.id, position: pos });
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setDropState(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDropState(null);
    const sourceId = e.dataTransfer.getData('text/plain');
    if (!sourceId || sourceId === node.id) { setDraggedId(null); return; }

    if (dropState) {
      const pos = dropState.position;
      if (pos === 'inside') {
        moveNode(sourceId, node.id, node.children.length);
      } else {
        const parentInfo = findParent(nodes, node.id);
        if (parentInfo) {
          const idx = getNodeIndex(parentInfo.parent, node.id);
          const insertIdx = pos === 'before' ? idx : idx + 1;
          moveNode(sourceId, parentInfo.parentId, insertIdx);
        }
      }
    }
    setDraggedId(null);
  };

  const isDropBefore = dropState?.targetId === node.id && dropState?.position === 'before';
  const isDropInside = dropState?.targetId === node.id && dropState?.position === 'inside';
  const isDropAfter = dropState?.targetId === node.id && dropState?.position === 'after';

  return (
    <div>
      {isDropBefore && <div className="outline-drop-line" style={{ marginLeft: `${12 + depth * 16}px` }} />}
      <div
        className={`outline-node ${isSelected ? 'selected' : ''} ${isDropInside ? 'drop-inside' : ''}`}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onClick={(e) => { e.stopPropagation(); selectNode(node.id); }}
        draggable={!isRoot}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <span className="outline-icon">{node.type === 'div' || node.type === 'grid' ? '▣' : node.type === 'image' ? '🖼' : node.type === 'heading' ? 'H' : '📄'}</span>
        <span>{node.content || (node.id === 'body' ? 'Body' : node.type)}</span>
        {node.children.length > 0 && <span className="outline-child-count">{node.children.length}</span>}
        <span className="outline-id">#{node.id.slice(0, 6)}</span>
      </div>
      {node.children.map((child) => (
        <TreeNode key={child.id} node={child} depth={depth + 1} />
      ))}
      {isDropAfter && <div className="outline-drop-line" style={{ marginLeft: `${12 + depth * 16}px` }} />}
    </div>
  );
}

export function LeftPanel() {
  const { addNode, nodes } = useStore();

  const handleDragStart = (e: React.DragEvent, type: 'div' | 'text' | 'image' | 'grid' | 'heading') => {
    e.dataTransfer.setData('elementType', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="left-panel">
      <div className="left-panel-scroll">
        <div className="panel-section">
          <div className="panel-title">Components</div>
          <div className="tool-tray">
            <div
              className="tool-item"
              draggable
              onDragStart={(e) => handleDragStart(e, 'div')}
            >
              <div className="tool-icon">▣</div>
              <span>Container</span>
            </div>
            <div
              className="tool-item"
              draggable
              onDragStart={(e) => handleDragStart(e, 'text')}
            >
              <div className="tool-icon">T</div>
              <span>Text</span>
            </div>
            <div
              className="tool-item"
              draggable
              onDragStart={(e) => handleDragStart(e, 'heading')}
            >
              <div className="tool-icon">H</div>
              <span>Heading</span>
            </div>
            <div
              className="tool-item"
              draggable
              onDragStart={(e) => handleDragStart(e, 'image')}
            >
              <div className="tool-icon">🖼</div>
              <span>Image</span>
            </div>
            <div
              className="tool-item"
              draggable
              onDragStart={(e) => handleDragStart(e, 'grid')}
            >
              <div className="tool-icon">⊞</div>
              <span>Grid</span>
            </div>
          </div>
        </div>
        <div className="panel-section outline-section">
          <div className="panel-title">Outline</div>
          <div className="outline-tree">
            {nodes.map((node) => (
              <TreeNode key={node.id} node={node} isRoot={node.id === 'body'} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
