import { createContext, useContext } from 'react';
import type { Node } from './types';

export interface Store {
  nodes: Node[];
  selectedId: string | null;
  draggedId: string | null;
  setDraggedId: (id: string | null) => void;
  addNode: (type: 'div' | 'text' | 'image' | 'grid' | 'heading') => void;
  selectNode: (id: string | null) => void;
  updateNodeStyle: (id: string, style: Record<string, string>) => void;
  updateNodeContent: (id: string, content: string) => void;
  updateNodeTag: (id: string, tag: string) => void;
  moveNode: (id: string, newParentId: string | null, index?: number) => void;
  removeNode: (id: string) => void;
  loadNodes: (nodes: Node[]) => void;
}

export const StoreContext = createContext<Store>(null!);

export function useStore() {
  return useContext(StoreContext);
}
