import { Cloud } from "lucide-react";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand-lockup" aria-label="EzioCC home">
      <span className="brand-mark" aria-hidden="true">
        <Cloud strokeWidth={1.8} />
        <span className="brand-mark-dot" />
      </span>
      {!compact && (
        <span className="brand-wordmark">
          Ezio<span>CC</span>
        </span>
      )}
    </div>
  );
}
