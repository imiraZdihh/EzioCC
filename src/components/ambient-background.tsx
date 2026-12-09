export function AmbientBackground({ animated = true }: { animated?: boolean }) {
  return (
    <div className={`ambient-background ${animated ? "is-animated" : ""}`} aria-hidden="true">
      <div className="ambient-grid" />
      <div className="ambient-orb ambient-orb-one" />
      <div className="ambient-orb ambient-orb-two" />
      <div className="ambient-orb ambient-orb-three" />
      <div className="ambient-noise" />
    </div>
  );
}
