import { useState, useMemo } from 'react';
import { useStore } from '../store';
import { Accordion } from './Accordion';
import { UnitControl } from './UnitControl';
import { ButtonGroup } from './ButtonGroup';
import { ColorControl } from './ColorControl';
import { SpacingCross } from './SpacingCross';
import { TagSelect } from './TagSelect';
import { LabelTooltip } from './LabelTooltip';
import type {
  Node,
  SectionConfig,
  SectionControl,
  ControlConfig,
  GroupCrossConfig,
  UnitControlConfig,
  SelectControlConfig,
  ButtonGroupControlConfig,
  ColorControlConfig,
  TextControlConfig,
  NumberControlConfig,
  TagSelectControlConfig,
} from '../types';
import controlsData from '../controls.json';

function findNode(nodes: Node[], id: string): Node | undefined {
  for (const n of nodes) {
    if (n.id === id) return n;
    const found = findNode(n.children, id);
    if (found) return found;
  }
  return undefined;
}

function shouldShow(control: SectionControl, section: SectionConfig, node: Node): boolean {
  if (control.showWhen) {
    const depId = control.showWhen.control;
    const depControl = findControl(section.controls, depId);
    if (depControl && 'cssProperty' in depControl && depControl.cssProperty) {
      const val = node.style[depControl.cssProperty];
      if (!val || !control.showWhen.value.includes(val)) return false;
    }
  }
  return true;
}

function findControl(controls: SectionControl[], id: string): SectionControl | undefined {
  for (const c of controls) {
    if (c.id === id) return c;
    if (c.type === 'group-cross') {
      for (const child of (c as GroupCrossConfig).children) {
        if (child.id === id) return child;
      }
    }
  }
  return undefined;
}

function isApplicable(control: SectionControl, elementType: 'container' | 'text'): boolean {
  if (!control.applicableTo) return true;
  return control.applicableTo.includes(elementType);
}

function matchesSearch(control: SectionControl, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  if ('label' in control && control.label?.toLowerCase().includes(q)) return true;
  if (control.type === 'group-cross') {
    const gc = control as GroupCrossConfig;
    return gc.children.some((c) => c.label?.toLowerCase().includes(q));
  }
  return false;
}

export function PropertyPanel() {
  const store = useStore();
  const { nodes, selectedId, removeNode, updateNodeContent, updateNodeStyle, updateNodeTag } = store;
  const [search, setSearch] = useState('');

  const selectedNode = selectedId ? findNode(nodes, selectedId) : null;

  const config = controlsData as { sections: SectionConfig[] };

  const elementType = selectedNode
    ? selectedNode.type === 'image' ? 'image' :
      selectedNode.type === 'div' || selectedNode.type === 'grid' ? 'container' : 'text'
    : 'container';

  const filteredSections = useMemo(() => {
    if (!selectedNode) return [];
    return config.sections
      .filter((section) => {
        if (section.applicableTo && !section.applicableTo.includes(elementType)) return false;
        return true;
      })
      .map((section) => ({
        ...section,
        controls: section.controls.filter((control) => {
          if (!isApplicable(control, elementType)) return false;
          if (!shouldShow(control, section, selectedNode)) return false;
          if (search && !matchesSearch(control, search)) return false;
          return true;
        }),
      }))
      .filter((section) => section.controls.length > 0);
  }, [config.sections, elementType, selectedNode, search]);

  if (!selectedNode) {
    return (
      <div className="right-panel">
        <div className="panel-section">
          <div className="empty-state" style={{ padding: '24px', textAlign: 'center' }}>
            Select an element to edit its properties
          </div>
        </div>
      </div>
    );
  }

  const containerTags = ['div', 'section', 'article', 'main', 'header', 'footer', 'nav', 'aside'];

  return (
    <div className="right-panel">
      <div className="right-panel-scroll">
      <div className="panel-section panel-header">
        <div className="panel-header-top">
          <div className="panel-header-info">
            <span className="panel-header-tag">{selectedNode.tag}</span>
            <span className="panel-header-id">#{selectedNode.id.slice(0, 6)}</span>
          </div>
          {selectedNode.id !== 'body' && (
            <button className="btn-delete" onClick={() => removeNode(selectedId!)} title="Delete element">
              ✕
            </button>
          )}
        </div>
        <div className="panel-header-content">
          {selectedNode.id !== 'body' && selectedNode.type !== 'image' && (
            <div className="prop-row">
              <LabelTooltip label="content" description="The inner text or label displayed inside the element" />
              <input
                type="text"
                className="prop-text-input"
                value={selectedNode.content}
                onChange={(e) => updateNodeContent(selectedNode.id, e.target.value)}
                placeholder="Element content"
              />
            </div>
          )}
          {selectedNode.type === 'image' && (
            <div className="prop-row">
              <LabelTooltip label="src" description="The URL of the image to display" />
              <input
                type="text"
                className="prop-text-input"
                value={selectedNode.content}
                onChange={(e) => updateNodeContent(selectedNode.id, e.target.value)}
                placeholder="Image URL"
              />
            </div>
          )}
          {selectedNode.type === 'heading' && (
            <div className="prop-row">
              <LabelTooltip label="level" description="The heading level (h1–h6). h1 is the highest level, h6 the lowest" />
              <select
                className="prop-select"
                value={selectedNode.tag}
                onChange={(e) => updateNodeTag(selectedNode.id, e.target.value)}
              >
                <option value="h1">h1</option>
                <option value="h2">h2</option>
                <option value="h3">h3</option>
                <option value="h4">h4</option>
                <option value="h5">h5</option>
                <option value="h6">h6</option>
              </select>
            </div>
          )}
          {selectedNode.type === 'div' && selectedNode.id !== 'body' && (
            <div className="prop-row">
              <LabelTooltip label="HTML tag" description="The semantic HTML element used for rendering. Affects SEO, accessibility, and default browser styles" />
              <select
                className="prop-select"
                value={selectedNode.tag}
                onChange={(e) => updateNodeTag(selectedNode.id, e.target.value)}
              >
                {containerTags.map((tag) => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="panel-section panel-search-section">
        <div className="search-bar">
          <input
            type="text"
            className="search-bar-input"
            placeholder="Search controls..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="search-bar-icon">🔍</span>
        </div>
      </div>

      {filteredSections.map((section) => (
        <Accordion
          key={section.id}
          title={section.label}
          icon={section.icon}
          description={section.description}
          defaultOpen={section.defaultOpen}
        >
          {section.controls.map((control) => {
            if (control.type === 'group-cross') {
              return (
                <SpacingCross
                  key={control.id}
                  group={control as GroupCrossConfig}
                  node={selectedNode}
                />
              );
            }
            const c = control as ControlConfig;
            const id = selectedNode.id;
            const value = selectedNode.style[c.cssProperty || ''] || '';
            return <ControlRenderer key={c.id} control={c} node={selectedNode} store={store} />;
          })}
        </Accordion>
      ))}
      </div>
    </div>
  );
}

function ControlRenderer({
  control,
  node,
  store,
}: {
  control: ControlConfig;
  node: Node;
  store: ReturnType<typeof useStore>;
}) {
  const { updateNodeStyle, updateNodeTag } = store;
  const id = node.id;
  const value = node.style[control.cssProperty || ''] || '';

  switch (control.type) {
    case 'unit': {
      const c = control as UnitControlConfig;
      return (
        <div className="prop-row">
          <LabelTooltip label={c.label} description={c.description} />
          <UnitControl
            selectedId={id}
            cssProperty={c.cssProperty}
            value={value}
            defaultUnit={c.defaultUnit}
            units={c.units}
          />
        </div>
      );
    }
    case 'select': {
      const c = control as SelectControlConfig;
      return (
        <div className="prop-row">
          <LabelTooltip label={c.label} description={c.description} />
          <select
            className="prop-select"
            value={value}
            onChange={(e) => updateNodeStyle(id, { [c.cssProperty]: e.target.value })}
          >
            {c.options.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      );
    }
    case 'button-group': {
      const c = control as ButtonGroupControlConfig;
      return (
        <ButtonGroup
          selectedId={id}
          cssProperty={c.cssProperty}
          value={value}
          options={c.options}
          label={c.label}
          description={c.description}
        />
      );
    }
    case 'color': {
      const c = control as ColorControlConfig;
      return (
        <ColorControl
          selectedId={id}
          cssProperty={c.cssProperty}
          value={value}
          label={c.label}
          description={c.description}
        />
      );
    }
    case 'text': {
      const c = control as TextControlConfig;
      return (
        <div className="prop-row">
          <LabelTooltip label={c.label} description={c.description} />
          <input
            type="text"
            className="prop-text-input"
            value={value}
            placeholder="—"
            onChange={(e) => updateNodeStyle(id, { [c.cssProperty]: e.target.value })}
          />
        </div>
      );
    }
    case 'number': {
      const c = control as NumberControlConfig;
      return (
        <div className="prop-row">
          <LabelTooltip label={c.label} description={c.description} />
          <input
            type="number"
            className="prop-number-input"
            value={value}
            placeholder="—"
            onChange={(e) => updateNodeStyle(id, { [c.cssProperty]: e.target.value })}
          />
        </div>
      );
    }
    case 'tag-select': {
      const c = control as TagSelectControlConfig;
      return (
        <TagSelect
          selectedId={id}
          currentTag={node.tag}
          elementType={node.type}
        />
      );
    }
    default:
      console.warn(`Unknown control type: ${(control as ControlConfig).type}`);
      return null;
  }
}
