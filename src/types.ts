export interface Node {
  id: string;
  type: 'div' | 'text' | 'image' | 'grid' | 'heading';
  tag: string;
  style: Record<string, string>;
  content: string;
  children: Node[];
}

export interface ControlOption {
  value: string;
  label: string;
  description?: string;
  icon?: string;
}

export interface ShowWhen {
  control: string;
  value: string[];
}

export interface BaseControl {
  id: string;
  label: string;
  description?: string;
  showWhen?: ShowWhen;
  applicableTo?: string[];
}

export interface UnitControlConfig extends BaseControl {
  type: 'unit';
  cssProperty: string;
  defaultUnit?: string;
  units?: string[];
}

export interface SelectControlConfig extends BaseControl {
  type: 'select';
  cssProperty: string;
  options: ControlOption[];
}

export interface ButtonGroupControlConfig extends BaseControl {
  type: 'button-group';
  cssProperty: string;
  options: ControlOption[];
}

export interface ColorControlConfig extends BaseControl {
  type: 'color';
  cssProperty: string;
}

export interface TextControlConfig extends BaseControl {
  type: 'text';
  cssProperty: string;
}

export interface NumberControlConfig extends BaseControl {
  type: 'number';
  cssProperty: string;
}

export interface TagSelectControlConfig extends BaseControl {
  type: 'tag-select';
}

export type ControlConfig =
  | UnitControlConfig
  | SelectControlConfig
  | ButtonGroupControlConfig
  | ColorControlConfig
  | TextControlConfig
  | NumberControlConfig
  | TagSelectControlConfig;

export interface GroupCrossConfig {
  id: string;
  type: 'group-cross';
  label: string;
  description?: string;
  layout?: 'cross' | 'grid2x2';
  linkable?: boolean;
  children: ControlConfig[];
  showWhen?: ShowWhen;
  applicableTo?: string[];
}

export type SectionControl = ControlConfig | GroupCrossConfig;

export interface SectionConfig {
  id: string;
  label: string;
  icon: string;
  description?: string;
  defaultOpen?: boolean;
  applicableTo?: string[];
  controls: SectionControl[];
}

export interface ControlsConfig {
  sections: SectionConfig[];
}
