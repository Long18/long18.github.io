/** The one ink duotone filter (grey, then dark to ink and light to paper); render it once per page. */
export function InkDuotoneFilter() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: 'absolute' }}>
      <filter id="ink-duotone" colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.078 0.33 0.64 0.957" />
          <feFuncG type="table" tableValues="0.078 0.33 0.64 0.953" />
          <feFuncB type="table" tableValues="0.059 0.31 0.62 0.937" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}
