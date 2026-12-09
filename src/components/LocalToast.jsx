import { useEffect, useState } from "react";
import { CircleCheck, Info } from "lucide-react";
export function notify(message, error = false) {
  window.dispatchEvent(
    new CustomEvent("cinebook-toast", {
      detail: { message, error, id: Date.now() },
    }),
  );
}
export function Toast() {
  const [item, set] = useState(null);
  useEffect(() => {
    const update = (e) => set(e.detail);
    window.addEventListener("cinebook-toast", update);
    return () => window.removeEventListener("cinebook-toast", update);
  }, []);
  useEffect(() => {
    if (item) {
      const timer = setTimeout(() => set(null), 4200);
      return () => clearTimeout(timer);
    }
  }, [item]);
  return (
    <div aria-live="polite">
      {item && (
        <div className="toast">
          {item.error ? <Info /> : <CircleCheck color="#22c55e" />}
          {item.message}
          <button aria-label="Dismiss notification" onClick={() => set(null)}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}
