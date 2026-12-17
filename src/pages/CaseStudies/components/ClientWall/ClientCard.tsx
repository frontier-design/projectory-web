import { useState, type MouseEvent } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import type { WallEvent } from './clientWallData';
import styles from './ClientCard.module.css';

/** Flips on hover (mouse), tap (touch) or keyboard focus. The back takes its event type's
    colour wash (one of the four brand accents, set per type in the CMS), like the Pricing
    cards. */
function ClientCard({ event }: { event: WallEvent }) {
  const [flipped, setFlipped] = useState(false);

  const onClick = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('a')) return;
    setFlipped((f) => !f);
  };

  return (
    <li
      className={`${styles.card} ${styles[event.eventType?.accent ?? 'coral']}`}
      data-flipped={flipped || undefined}
      onClick={onClick}
      onMouseLeave={() => setFlipped(false)}
    >
      <div className={styles.cardInner}>
        <div className={styles.front}>
          <img src={event.logo} alt="" className={styles.logo} loading="lazy" />
          <button
            type="button"
            className={styles.flipButton}
            aria-label={`${event.name}: show event details`}
            aria-expanded={flipped}
          />
        </div>

        <div className={styles.back}>
          {event.eventType && <p className={styles.backType}>{event.eventType.name}</p>}
          <p className={styles.backClient}>{event.name}</p>
          {(event.attendance || event.location) && (
            <dl className={styles.meta}>
              {event.attendance && (
                <div>
                  <dt>Attendance</dt>
                  <dd>{event.attendance.toLocaleString('en-US')} attendees</dd>
                </div>
              )}
              {event.location && (
                <div>
                  <dt>Location</dt>
                  <dd>{event.location}</dd>
                </div>
              )}
            </dl>
          )}
          {event.video && (
            <a
              href={event.video}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.video}
            >
              Watch video
              <FiArrowRight aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

export default ClientCard;
