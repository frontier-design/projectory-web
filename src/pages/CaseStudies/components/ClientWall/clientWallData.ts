// Client wall (Case Studies page). Everything here is edited by the client in Frontier CMS
// (see .pages.yml):
//   content/event-types/*.json  one file per event type: name, card colour, position
//   content/industries/*.json   one file per industry: name, position
//   content/client-wall.json    the cards; each points at its event type and industry file
// Logos are uploaded to public/media/client-wall/.
import content from '../../../../../content/client-wall.json';

/** The four brand accents a card's back can wear. */
export const ACCENTS = ['coral', 'teal', 'lime', 'pink'] as const;
export type Accent = (typeof ACCENTS)[number];

export type EventType = { key: string; name: string; accent: Accent };
export type Industry = { key: string; name: string };

export type WallEvent = {
  id: string;
  name: string;
  logo: string;
  /** Missing when the card's event type or industry was deleted in the CMS. */
  eventType?: EventType;
  industry?: Industry;
  location?: string;
  attendance?: number;
  /** A testimonial video link, when there is one. */
  video?: string;
};

type Saved = Record<string, unknown>;

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** A content file's key: its file name without `.json`. The CMS stores a reference as the
    file's path (`content/event-types/sales-kickoff.json`); this matches that or a bare name. */
const fileKey = (path: unknown) =>
  text(path)
    .split('/')
    .pop()!
    .replace(/\.json$/, '');

/** Entries of one CMS collection, in dropdown order: by position (entries without one go
    last), then by name. Entries without a name are left out. */
function readCollection(files: Record<string, Saved>) {
  return Object.entries(files)
    .map(([path, entry]) => ({
      key: fileKey(path),
      name: text(entry.name),
      order: typeof entry.order === 'number' ? entry.order : Number.POSITIVE_INFINITY,
      entry,
    }))
    .filter((e) => e.name)
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

const typeFiles = import.meta.glob<Saved>('/content/event-types/*.json', {
  eager: true,
  import: 'default',
});
const industryFiles = import.meta.glob<Saved>('/content/industries/*.json', {
  eager: true,
  import: 'default',
});

/** Every event type. One without a chosen colour takes the accents in turn by its position,
    so any number of types works. */
export const eventTypes: EventType[] = readCollection(typeFiles).map(({ key, name, entry }, i) => {
  const color = text(entry.color) as Accent;
  return { key, name, accent: ACCENTS.includes(color) ? color : ACCENTS[i % ACCENTS.length] };
});

export const industries: Industry[] = readCollection(industryFiles).map(({ key, name }) => ({
  key,
  name,
}));

const typeByKey = new Map(eventTypes.map((t) => [t.key, t]));
const industryByKey = new Map(industries.map((i) => [i.key, i]));

/** Cards as saved, minus any the wall can't show: an empty list item, or one missing its
    client name or logo. */
export const wallEvents: WallEvent[] = ((content.cards ?? []) as (Saved | null)[]).flatMap(
  (card, i) => {
    if (!card) return [];
    const name = text(card.client);
    const logo = text(card.logo);
    if (!name || !logo) return [];
    const attendance = Number(card.attendance);
    return [
      {
        id: `${i}-${name}`,
        name,
        logo,
        eventType: typeByKey.get(fileKey(card.eventType)),
        industry: industryByKey.get(fileKey(card.industry)),
        location: text(card.location) || undefined,
        attendance: attendance > 0 ? Math.round(attendance) : undefined,
        video: text(card.video) || undefined,
      },
    ];
  }
);

/** Only the options some card uses, in dropdown order. */
export const usedEventTypes = eventTypes.filter((t) => wallEvents.some((e) => e.eventType === t));
export const usedIndustries = industries.filter((i) => wallEvents.some((e) => e.industry === i));
