import type { ExploreMapProp, ExploreMapPropKind } from '../../content/schema';
import { exploreMapPropKindSchema } from '../../content/schema';
import { exploreMapText } from './explore-map-text';

const KINDS = exploreMapPropKindSchema.options;

type ExploreMapPropsEditorProps = {
  props: ExploreMapProp[];
  onChange: (props: ExploreMapProp[]) => void;
};

export function ExploreMapPropsEditor({ props, onChange }: ExploreMapPropsEditorProps) {
  return (
    <section className="form-stack">
      <h3 className="h3">{exploreMapText.propsTitle}</h3>
      <button
        type="button"
        className="btn btn--ghost"
        onClick={() =>
          onChange([...props, { kind: 'tree' as ExploreMapPropKind, u: 0.5, v: 0.5, scale: 1 }])
        }
      >
        {exploreMapText.addProp}
      </button>
      {props.map((prop, index) => (
        <div key={`${prop.kind}-${index}`} className="card card--flat toolbar">
          <label className="field">
            <span className="field__label">{exploreMapText.propKind}</span>
            <select
              className="select"
              value={prop.kind}
              onChange={(e) => {
                const kind = e.target.value as ExploreMapPropKind;
                onChange(props.map((p, i) => (i === index ? { ...p, kind } : p)));
              }}
            >
              {KINDS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => onChange(props.filter((_, i) => i !== index))}
          >
            {exploreMapText.removeProp}
          </button>
        </div>
      ))}
    </section>
  );
}