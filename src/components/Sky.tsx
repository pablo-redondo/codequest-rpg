/** Sol (o luna y estrellas, de noche) de la zona. Toma color y altura del CSS. */
export function Sky({ night }: { night: boolean }) {
  return (
    <span className="sky-layer" aria-hidden="true">
      {night && <span className="stars" />}
      <span className={night ? 'sun moon' : 'sun'} />
    </span>
  );
}
