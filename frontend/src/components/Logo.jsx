/**
 * NeelHub ka final logo (concept B · NH ligature).
 * Geometry handoff document ke mutabiq: viewBox 12 14 96 72.
 * tone="dark"  → dark background par (ivory danday, gold #C8A46A)
 * tone="light" → light background par (charcoal danday, gold #8A6A3B)
 */
export function LogoMark({ tone = 'dark', size = 40, title }) {
  const bar = tone === 'dark' ? '#F7F4EE' : '#14161B';
  const gold = tone === 'dark' ? '#C8A46A' : '#8A6A3B';
  return (
    <svg
      viewBox="12 14 96 72"
      width={size}
      height={(size * 72) / 96}
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect x="12" y="14" width="12" height="72" fill={bar} />
      <rect x="54" y="14" width="12" height="72" fill={bar} />
      <rect x="96" y="14" width="12" height="72" fill={bar} />
      <polygon points="12,14 24,14 66,86 54,86" fill={gold} />
      <rect x="66" y="44" width="30" height="12" fill={gold} />
    </svg>
  );
}

export function Logo({ tone = 'dark', sub = true }) {
  return (
    <span className={`logo logo--${tone}`}>
      <LogoMark tone={tone} size={38} />
      <span className="logo__text">
        <span className="logo__word">
          Neel<span className="logo__hub">Hub</span>
        </span>
        {sub && <span className="logo__sub">General Order Suppliers</span>}
      </span>
    </span>
  );
}
