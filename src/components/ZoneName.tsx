/** "Aldea de las Variables": la última palabra es el concepto y manda. */
export function ZoneName({ name }: { name: string }) {
  const cut = name.lastIndexOf(' ');
  return (
    <span className="zone-name">
      <span className="zone-place">{name.slice(0, cut)}</span> <span className="zone-concept">{name.slice(cut + 1)}</span>
    </span>
  );
}
