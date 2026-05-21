import { useStore } from '../store';

interface Props {
  selectedId: string;
  currentTag: string;
  elementType: 'div' | 'text' | 'heading';
}

const CONTAINER_TAGS = ['div', 'section', 'article', 'main', 'header', 'footer', 'nav', 'aside'];
const TEXT_TAGS = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'label'];
const HEADING_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

export function TagSelect({ selectedId, currentTag, elementType }: Props) {
  const { updateNodeTag } = useStore();
  const tags = elementType === 'div' ? CONTAINER_TAGS :
    elementType === 'heading' ? HEADING_TAGS : TEXT_TAGS;

  return (
    <div className="tag-select">
      <span className="tag-select-label">Tag</span>
      <select
        className="tag-select-dropdown"
        value={currentTag}
        onChange={(e) => updateNodeTag(selectedId, e.target.value)}
      >
        {tags.map((tag) => (
          <option key={tag} value={tag}>
            {tag}
          </option>
        ))}
      </select>
    </div>
  );
}
