import { useCampusStore } from '../state/useCampusStore';

/**
 * Screen-reader status announcer for selection, search, camera focus, and errors.
 */
export function LiveAnnouncer() {
  const liveAnnouncement = useCampusStore((s) => s.liveAnnouncement);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    >
      {liveAnnouncement}
    </div>
  );
}
