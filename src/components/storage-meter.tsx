import { useEffect, useState } from "react";
import { Infinity as InfinityIcon } from "lucide-react";

export function StorageMeter({ usedGB }: { usedGB: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayValue(usedGB);
      return;
    }

    const startedAt = performance.now();
    const duration = 1100;
    let frame = 0;

    const tick = (time: number) => {
      const elapsed = Math.min((time - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplayValue(usedGB * eased);
      if (elapsed < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [usedGB]);

  return (
    <div
      className="storage-meter"
      aria-label={`${usedGB.toFixed(1)} gigabytes used of unlimited storage`}
    >
      <div className="storage-meter-heading">
        <div>
          <span className="storage-number">
            {displayValue.toFixed(displayValue % 1 === 0 ? 0 : 1)}
          </span>
          <span className="storage-unit">GB</span>
          <span className="storage-divider">/</span>
          <InfinityIcon className="storage-infinity" strokeWidth={1.7} />
        </div>
        <span className="unlimited-badge">
          <span /> Unlimited
        </span>
      </div>
      <div className="storage-track" aria-hidden="true">
        <div className="storage-fill">
          <div className="storage-shimmer" />
          <span className="storage-fill-tip" />
        </div>
      </div>
      <div className="storage-meter-footer">
        <span>10 GB included in your demo cloud</span>
        <span>No limits. Just space.</span>
      </div>
    </div>
  );
}
