import { useStore } from '../store';

function parseUnit(val: string): { value: string; unit: string } {
  const match = val.match(/^(-?\d*\.?\d+)(.*)$/);
  if (match) return { value: match[1], unit: match[2] || 'px' };
  return { value: '', unit: 'px' };
}

interface Props {
  selectedId: string;
  cssProperty: string;
  value: string;
  defaultUnit?: string;
  units?: string[];
}

export function UnitControl({ selectedId, cssProperty, value, defaultUnit = 'px', units = ['px', '%', 'em', 'rem', 'vw', 'vh'] }: Props) {
  const { updateNodeStyle } = useStore();
  const { value: numVal, unit } = parseUnit(value || '');

  const handleValueChange = (newVal: string) => {
    if (newVal === '') {
      updateNodeStyle(selectedId, { [cssProperty]: '' });
      return;
    }
    updateNodeStyle(selectedId, { [cssProperty]: newVal + unit });
  };

  const handleUnitChange = (newUnit: string) => {
    if (numVal === '' && value) {
      const parsed = parseUnit(value);
      updateNodeStyle(selectedId, { [cssProperty]: parsed.value + newUnit });
    } else {
      updateNodeStyle(selectedId, { [cssProperty]: (numVal || '0') + newUnit });
    }
  };

  const displayUnits = units.length === 1 && units[0] === '' ? [] : units;

  return (
    <div className="unit-control">
      <input
        type="text"
        className="unit-control-input"
        value={numVal}
        onChange={(e) => handleValueChange(e.target.value)}
        placeholder="—"
      />
      {displayUnits.length > 0 && (
        <select
          className="unit-control-select"
          value={unit || defaultUnit}
          onChange={(e) => handleUnitChange(e.target.value)}
        >
          {displayUnits.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
      )}
    </div>
  );
}
