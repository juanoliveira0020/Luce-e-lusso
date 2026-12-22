export function Choices<T extends string>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: { id: T; label: string; swatch?: string }[];
  onChange: (id: T) => void;
}) {
  const current = options.find((o) => o.id === value);
  const swatches = options.every((o) => o.swatch);
  return (
    <fieldset className="choices">
      <legend>
        {label}
        {swatches && current && <span> · {current.label}</span>}
      </legend>
      <div className="choices__row">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={swatches ? 'swatch' : 'chip'}
            aria-pressed={o.id === value}
            aria-label={swatches ? o.label : undefined}
            title={swatches ? o.label : undefined}
            onClick={() => onChange(o.id)}
          >
            {swatches ? <i style={{ background: o.swatch }} /> : o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Loading({ error, retry }: { error?: string; retry: () => void }) {
  if (error)
    return (
      <div className="stage__status" role="alert">
        <p>{error}</p>
        <button type="button" className="btn btn--ghost" onClick={retry}>
          Tentar novamente
        </button>
      </div>
    );
  return (
    <div className="stage__status" role="status">
      <span className="spinner" />
      <p>Preparando a peça em 3D</p>
    </div>
  );
}
