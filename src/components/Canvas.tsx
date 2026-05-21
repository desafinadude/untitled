import { useState, useRef, useCallback, useEffect } from 'react';
import { useStore } from '../store';
import type { Node as NodeType } from '../types';

const CONTAINER_TAGS = ['div', 'section', 'article', 'main', 'header', 'footer', 'nav', 'aside'] as const;

function isContainerTag(tag: string): boolean {
  return CONTAINER_TAGS.includes(tag as typeof CONTAINER_TAGS[number]);
}

function CanvasNode({ node }: { node: NodeType }) {
  const { selectedId, selectNode, updateNodeContent, draggedId, setDraggedId, moveNode, addNode } = useStore();
  const isBody = node.id === 'body';
  const [editing, setEditing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const editRef = useRef<HTMLElement | null>(null);
  const isSelected = selectedId === node.id;
  const isSelf = draggedId === node.id;

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setEditing(true);
  }, []);

  const finishEditing = useCallback(() => {
    if (editRef.current) {
      const text = editRef.current.textContent || '';
      updateNodeContent(node.id, text);
    }
    setEditing(false);
  }, [node.id, updateNodeContent]);

  useEffect(() => {
    if (!editing) return;
    const el = editRef.current;
    if (!el) return;
    el.contentEditable = 'true';
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        el.textContent = node.content;
        finishEditing();
      }
    };
    el.addEventListener('keydown', handleKeyDown);
    el.addEventListener('blur', finishEditing);
    return () => {
      el.contentEditable = 'false';
      el.removeEventListener('keydown', handleKeyDown);
      el.removeEventListener('blur', finishEditing);
    };
  }, [editing, finishEditing, node.content]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectNode(node.id);
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    e.dataTransfer.setData('text/plain', node.id);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedId(node.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const isMove = e.dataTransfer.types.includes('text/plain');
    e.dataTransfer.dropEffect = isMove ? 'move' : 'copy';
    if (!isSelf) setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const sourceId = e.dataTransfer.getData('text/plain');
    const elementType = e.dataTransfer.getData('elementType') as 'div' | 'text' | 'image' | 'grid' | 'heading' | '';
    if (sourceId && sourceId !== node.id) {
      moveNode(sourceId, node.id, node.children.length);
    } else if (elementType && isBody) {
      addNode(elementType);
    }
    setDraggedId(null);
  };

  const Tag = node.tag as keyof JSX.IntrinsicElements;

  const children = node.children.map((child) => (
    <CanvasNode key={child.id} node={child} />
  ));

  const selClass = isSelected ? 'selected' : '';
  const editClass = editing ? 'editing' : '';
  const overClass = dragOver && !isSelf ? 'drag-over' : '';

  if (node.type === 'image') {
    return (
      <div
        ref={editRef as React.Ref<HTMLDivElement>}
        style={node.style}
        onClick={handleClick}
        data-node-id={node.id}
        draggable={!isBody}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`canvas-img ${selClass} ${overClass}`}
      >
        <img src={node.content || ''} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }} />
      </div>
    );
  }

  if (isContainerTag(node.tag)) {
    return (
      <Tag
        ref={editRef as React.Ref<HTMLDivElement>}
        style={node.style}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        data-node-id={node.id}
        draggable={!isBody}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`canvas-div ${selClass} ${editClass} ${overClass}`}
      >
        {!editing && node.content}
        {children}
      </Tag>
    );
  }

  return (
    <Tag
      ref={editRef as React.Ref<HTMLParagraphElement>}
      style={node.style}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      data-node-id={node.id}
      draggable={!isBody}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`canvas-text ${selClass} ${editClass} ${overClass}`}
    >
      {!editing && node.content}
      {children}
    </Tag>
  );
}

export function Canvas({ deviceMode }: { deviceMode: 'desktop' | 'tablet' | 'phone' }) {
  const { nodes, addNode, selectNode, moveNode, setDraggedId } = useStore();
  const rootNode = nodes[0];
  const [dragOver, setDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    const isMove = e.dataTransfer.types.includes('text/plain');
    e.dataTransfer.dropEffect = isMove ? 'move' : 'copy';
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const sourceId = e.dataTransfer.getData('text/plain');
    const elementType = e.dataTransfer.getData('elementType') as 'div' | 'text' | 'image' | 'grid' | 'heading' | '';
    if (sourceId) {
      moveNode(sourceId, null, rootNode?.children.length ?? 0);
    } else if (elementType) {
      addNode(elementType);
    }
    setDraggedId(null);
  };

  const handleCanvasClick = () => {
    selectNode(null);
  };

  const hasChildren = rootNode && rootNode.children.length > 0;
  const isResponsive = deviceMode !== 'desktop';
  const frameWidth = deviceMode === 'tablet' ? '768px' : deviceMode === 'phone' ? '375px' : '100%';

  const canvasContent = (
    <>
      {!hasChildren && (
        <div className="canvas-placeholder">Drag components here</div>
      )}
      {rootNode && <CanvasNode key={rootNode.id} node={rootNode} />}
    </>
  );

  return (
    <div
      className={`canvas ${dragOver ? 'drag-over' : ''} ${isResponsive ? 'canvas-device' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleCanvasClick}
    >
      {isResponsive ? (
        <div className="canvas-frame" style={{ maxWidth: frameWidth }}>
          {canvasContent}
        </div>
      ) : canvasContent}
    </div>
  );
}
