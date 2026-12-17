import { useMemo, useState } from 'react';
import SectionHeader from '../SectionHeader/SectionHeader';
import ClientCard from './ClientCard';
import GlassSelect from './GlassSelect';
import { usedEventTypes, usedIndustries, wallEvents, type WallEvent } from './clientWallData';
import styles from './ClientWall.module.css';

const typeNames = [...new Set(usedEventTypes.map((t) => t.name))];
const industryNames = [...new Set(usedIndustries.map((i) => i.name))];

const matches = (e: WallEvent, t: string | null, i: string | null) =>
  (!t || e.eventType?.name === t) && (!i || e.industry?.name === i);

/** Every event as a client logo, filtered by event type and industry from two glass dropdowns.
    Hovering or tapping a logo flips it to the event's details. The cards come from
    Frontier CMS, and so are the event types and industries the dropdowns list (any number
    of each); with no cards saved, the section is left out. Filters match by name. */
const ClientWall = () => {
  const [type, setType] = useState<string | null>(null);
  const [industry, setIndustry] = useState<string | null>(null);

  const visible = useMemo(
    () => wallEvents.filter((e) => matches(e, type, industry)),
    [type, industry]
  );
  const total = wallEvents.length;
  const filtered = type !== null || industry !== null;

  // Each option's count respects the other filter.
  const typeCount = (t: string | null) => wallEvents.filter((e) => matches(e, t, industry)).length;
  const industryCount = (i: string | null) => wallEvents.filter((e) => matches(e, type, i)).length;

  if (total === 0) return null;

  return (
    <section className={styles.section}>
      <SectionHeader eyebrow="Our Clients" title={`${total} Voices\nFind Yours`} accent="lime" />

      <div className={styles.body}>
        <div className={styles.filterBar}>
          <GlassSelect
            allLabel="All Event Types"
            label="Event type"
            options={typeNames}
            value={type}
            countFor={typeCount}
            onChange={setType}
          />
          <GlassSelect
            allLabel="All Industries"
            label="Industry"
            options={industryNames}
            value={industry}
            countFor={industryCount}
            onChange={setIndustry}
          />
        </div>

        <p className={styles.summary} aria-live="polite">
          {filtered ? (
            <>
              Showing <strong>{visible.length}</strong> of {total} events
              <button
                type="button"
                className={styles.clear}
                onClick={() => {
                  setType(null);
                  setIndustry(null);
                }}
              >
                Clear
              </button>
            </>
          ) : (
            <>
              All <strong>{total}</strong> events
            </>
          )}
        </p>

        {visible.length > 0 ? (
          <ul className={styles.grid}>
            {visible.map((event) => (
              <ClientCard key={event.id} event={event} />
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>No events match these filters.</p>
        )}
      </div>
    </section>
  );
};

export default ClientWall;
