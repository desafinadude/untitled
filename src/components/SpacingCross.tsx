import { useState, useCallback } from 'react';
import { useStore } from '../store';
import { UnitControl } from './UnitControl';
import type { UnitControlConfig, GroupCrossConfig } from '../types';
import type { Node } from '../types';

interface Props {
  group: GroupCrossConfig;
  node: Node;
}

export function SpacingCross({ group, node }: Props) {
  const { updateNodeStyle } = useStore();
  const [linked, setLinked] = useState(true);

  const children = group.children as UnitControlConfig[];

  const setAll = useCallback(
    (val: string) => {
      const patch: Record<string, string> = {};
      children.forEach((c) => { patch[c.cssProperty] = val; });
      updateNodeStyle(node.id, patch);
    },
    [children, node.id, updateNodeStyle]
  );

  if (group.layout === 'grid2x2') {
    if (linked) {
      const first = children[0];
      const currentVal = node.style[first?.cssProperty || ''] || '';
      return (
        <div className="spacing-cross-wrap">
          <div className="spacing-cross-single">
            <div className="unit-control">
              <input
                type="text"
                className="unit-control-input"
                value={currentVal.replace(/[^\d.]/g, '')}
                onChange={(e) => {
                  const unit = currentVal.replace(/[\d.]+/, '') || 'px';
                  setAll(e.target.value + unit);
                }}
                placeholder="—"
              />
              <select
                className="unit-control-select"
                value={currentVal.replace(/[\d.]+/, '') || 'px'}
                onChange={(e) => {
                  const num = currentVal.replace(/[^\d.]+/g, '') || '0';
                  setAll(num + e.target.value);
                }}
              >
                {(first?.units || ['px', '%', 'em', 'rem']).map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div className="spacing-cross-center">
              <button
                className={`link-btn ${linked ? 'linked' : ''}`}
                onClick={() => setLinked(false)}
                title="Edit individually"
              >
                ⊞
              </button>
            </div>
            <span className="spacing-cross-label">All corners</span>
          </div>
        </div>
      );
    }
    return (
      <div className="spacing-cross-wrap">
        <div className="border-radius-grid">
          <div className="br-corner">
            <UnitControl
              selectedId={node.id}
              cssProperty={children[0]?.cssProperty || ''}
              value={node.style[children[0]?.cssProperty || ''] || ''}
              defaultUnit={children[0]?.defaultUnit}
              units={children[0]?.units}
            />
            <span className="spacing-cross-label">{children[0]?.label}</span>
          </div>
          <div className="br-corner">
            <UnitControl
              selectedId={node.id}
              cssProperty={children[1]?.cssProperty || ''}
              value={node.style[children[1]?.cssProperty || ''] || ''}
              defaultUnit={children[1]?.defaultUnit}
              units={children[1]?.units}
            />
            <span className="spacing-cross-label">{children[1]?.label}</span>
          </div>
          <div className="br-center">
            {group.linkable && (
              <button
                className={`link-btn ${linked ? 'linked' : ''}`}
                onClick={() => setLinked(true)}
                title="Link all corners"
              >
                ⛓
              </button>
            )}
          </div>
          <div className="br-corner">
            <UnitControl
              selectedId={node.id}
              cssProperty={children[2]?.cssProperty || ''}
              value={node.style[children[2]?.cssProperty || ''] || ''}
              defaultUnit={children[2]?.defaultUnit}
              units={children[2]?.units}
            />
            <span className="spacing-cross-label">{children[2]?.label}</span>
          </div>
          <div className="br-corner">
            <UnitControl
              selectedId={node.id}
              cssProperty={children[3]?.cssProperty || ''}
              value={node.style[children[3]?.cssProperty || ''] || ''}
              defaultUnit={children[3]?.defaultUnit}
              units={children[3]?.units}
            />
            <span className="spacing-cross-label">{children[3]?.label}</span>
          </div>
        </div>
      </div>
    );
  }

  if (!linked) {
    return (
      <div className="spacing-cross-wrap">
        <div className="spacing-cross">
          <div className="spacing-cross-top">
            <UnitControl
              selectedId={node.id}
              cssProperty={children[0]?.cssProperty || ''}
              value={node.style[children[0]?.cssProperty || ''] || ''}
              defaultUnit={children[0]?.defaultUnit}
              units={children[0]?.units}
            />
            <span className="spacing-cross-label">{children[0]?.label}</span>
          </div>
          <div className="spacing-cross-middle">
            <div className="spacing-cross-side">
              <UnitControl
                selectedId={node.id}
                cssProperty={children[3]?.cssProperty || ''}
                value={node.style[children[3]?.cssProperty || ''] || ''}
                defaultUnit={children[3]?.defaultUnit}
                units={children[3]?.units}
              />
              <span className="spacing-cross-label">{children[3]?.label}</span>
            </div>
            <div className="spacing-cross-center">
              <button
                className={`link-btn ${linked ? 'linked' : ''}`}
                onClick={() => setLinked(true)}
                title="Link all sides"
              >
                ⛓
              </button>
            </div>
            <div className="spacing-cross-side">
              <UnitControl
                selectedId={node.id}
                cssProperty={children[1]?.cssProperty || ''}
                value={node.style[children[1]?.cssProperty || ''] || ''}
                defaultUnit={children[1]?.defaultUnit}
                units={children[1]?.units}
              />
              <span className="spacing-cross-label">{children[1]?.label}</span>
            </div>
          </div>
          <div className="spacing-cross-bottom">
            <UnitControl
              selectedId={node.id}
              cssProperty={children[2]?.cssProperty || ''}
              value={node.style[children[2]?.cssProperty || ''] || ''}
              defaultUnit={children[2]?.defaultUnit}
              units={children[2]?.units}
            />
            <span className="spacing-cross-label">{children[2]?.label}</span>
          </div>
        </div>
      </div>
    );
  }

  const first = children[0];
  const currentVal = node.style[first?.cssProperty || ''] || '';

  return (
    <div className="spacing-cross-wrap">
      <div className="spacing-cross-single">
        <div className="unit-control">
          <input
            type="text"
            className="unit-control-input"
            value={currentVal.replace(/[^\d.]/g, '')}
            onChange={(e) => {
              const unit = currentVal.replace(/[\d.]+/, '') || 'px';
              setAll(e.target.value + unit);
            }}
            placeholder="—"
          />
          <select
            className="unit-control-select"
            value={currentVal.replace(/[\d.]+/, '') || 'px'}
            onChange={(e) => {
              const num = currentVal.replace(/[^\d.]+/g, '') || '0';
              setAll(num + e.target.value);
            }}
          >
            {(first?.units || ['px', '%', 'em', 'rem', 'vw', 'vh']).map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
        <div className="spacing-cross-center">
          <button
            className={`link-btn ${linked ? 'linked' : ''}`}
            onClick={() => setLinked(false)}
            title="Edit individually"
          >
            ⊞
          </button>
        </div>
        <span className="spacing-cross-label">All sides</span>
      </div>
    </div>
  );
}
