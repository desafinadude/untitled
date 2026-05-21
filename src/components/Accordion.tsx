import { useState, type ReactNode } from 'react';

interface Props {
  title: string;
  icon?: string;
  description?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function Accordion({ title, icon, description, defaultOpen = false, children }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="accordion">
      <button className="accordion-header" onClick={() => setOpen(!open)}>
        <span className="accordion-header-left">
          {icon && (
            <span className="accordion-icon-wrap">
              <span className="accordion-icon">{icon}</span>
              {description && <span className="tooltip-bubble section-tooltip">{description}</span>}
            </span>
          )}
          <span>{title}</span>
        </span>
        <span className="accordion-chevron">{open ? '▾' : '▸'}</span>
      </button>
      {open && <div className="accordion-body">{children}</div>}
    </div>
  );
}
