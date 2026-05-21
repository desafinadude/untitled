interface Props {
  label: string;
  description?: string;
}

export function LabelTooltip({ label, description }: Props) {
  return (
    <span className={`prop-label ${description ? 'has-tooltip' : ''}`} tabIndex={description ? 0 : undefined}>
      {label}
      {description && <span className="tooltip-bubble">{description}</span>}
    </span>
  );
}
