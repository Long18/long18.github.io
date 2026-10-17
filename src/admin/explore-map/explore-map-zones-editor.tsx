import type { ExploreMapZone } from '../../content/schema';
import { I18nTextInput } from '../kit/i18n-text-input';
import { exploreMapText } from './explore-map-text';

type ExploreMapZonesEditorProps = {
  zones: ExploreMapZone[];
  onChange: (zones: ExploreMapZone[]) => void;
};

export function ExploreMapZonesEditor({ zones, onChange }: ExploreMapZonesEditorProps) {
  return (
    <section className="form-stack">
      <h3 className="h3">{exploreMapText.zonesTitle}</h3>
      {zones.map((zone, index) => (
        <fieldset key={zone.id} className="card card--flat">
          <legend className="h4">{zone.id}</legend>
          <label className="field">
            <span className="field__label">{exploreMapText.zoneColor}</span>
            <input
              className="input"
              type="color"
              value={zone.color}
              onChange={(e) => {
                const next = zones.map((z, i) =>
                  i === index ? { ...z, color: e.target.value } : z,
                );
                onChange(next);
              }}
            />
          </label>
          <I18nTextInput
            value={zone.label}
            onChange={(label) => {
              const next = zones.map((z, i) => (i === index ? { ...z, label } : z));
              onChange(next);
            }}
            enLabel={exploreMapText.zoneLabelEn}
            viLabel={exploreMapText.zoneLabelVi}
            required
          />
        </fieldset>
      ))}
    </section>
  );
}