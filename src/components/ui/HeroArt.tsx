const covers = { patient: 'coast', academy: 'study' } as const;

export function HeroArt({ audience }: { audience: keyof typeof covers }) {
  return (
    <div className="hero-art">
      <div className="hero-frame">
        <img alt="" src={`/art/${covers[audience]}.webp`} />
      </div>
    </div>
  );
}
