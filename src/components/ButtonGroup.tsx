import { useStore } from '../store';
import { LabelTooltip } from './LabelTooltip';

interface Option {
  value: string;
  label: string;
  description?: string;
}

interface Props {
  selectedId: string;
  cssProperty: string;
  value: string;
  options: Option[];
  label?: string;
  description?: string;
}

export function ButtonGroup({ selectedId, cssProperty, value, options, label, description }: Props) {
  const { updateNodeStyle } = useStore();

  return (
    <div className="button-group-wrap">
      {label && <LabelTooltip label={label} description={description} />}
      <div className="button-group">
        {options.map((opt) => (
          <button
            key={opt.value}
            className={`button-group-btn ${value === opt.value ? 'active' : ''}`}
            onClick={() => updateNodeStyle(selectedId, { [cssProperty]: opt.value })}
            title={opt.description || opt.value}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
