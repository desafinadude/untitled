import { useStore } from '../store';
import { LabelTooltip } from './LabelTooltip';

interface Props {
  selectedId: string;
  cssProperty: string;
  value: string;
  label?: string;
  description?: string;
}

export function ColorControl({ selectedId, cssProperty, value, label, description }: Props) {
  const { updateNodeStyle } = useStore();

  return (
    <div className="color-control">
      {label && <LabelTooltip label={label} description={description} />}
      <div className="color-control-wrap">
        <input
          type="color"
          className="color-control-swatch"
          value={value || '#000000'}
          onChange={(e) => updateNodeStyle(selectedId, { [cssProperty]: e.target.value })}
        />
        <input
          type="text"
          className="color-control-text"
          value={value || ''}
          onChange={(e) => updateNodeStyle(selectedId, { [cssProperty]: e.target.value })}
          placeholder="#000000"
        />
      </div>
    </div>
  );
}
