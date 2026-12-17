// Client wall (Case Studies page). The cards are edited by the client in Frontier CMS,
// which saves them to content/client-wall.json and their logos to public/media/client-wall/
// (see .pages.yml). The event type and industry lists below must match the select options
// there.
import content from '../../../../../content/client-wall.json';

export const eventTypes = [
  'Sales Kickoff',
  'Leadership Summit',
  'User/Customer Conference',
  'Industry Event',
] as const;

export const industries = [
  'Finance',
  'Healthcare',
  'Tech',
  'Construction',
  'Retail',
  'Professional Services',
  'Energy',
  'Media',
  'Logistics',
  'Events',
] as const;

export type EventType = (typeof eventTypes)[number];
export type Industry = (typeof industries)[number];

export type WallEvent = {
  id: string;
  name: string;
  logo: string;
  eventType: EventType;
  industry: Industry;
  location?: string;
  attendance?: number;
  /** A testimonial video link, when there is one. */
  video?: string;
};

type SavedCard = {
  client?: unknown;
  logo?: unknown;
  eventType?: unknown;
  industry?: unknown;
  location?: unknown;
  attendance?: unknown;
  video?: unknown;
};

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
const isEventType = (value: string): value is EventType =>
  (eventTypes as readonly string[]).includes(value);
const isIndustry = (value: string): value is Industry =>
  (industries as readonly string[]).includes(value);

/** Cards as saved, minus any the wall can't show: an empty list item, or one missing its
    client name, logo, event type or industry. */
export const wallEvents: WallEvent[] = ((content.cards ?? []) as (SavedCard | null)[]).flatMap(
  (card, i) => {
    if (!card) return [];
    const name = text(card.client);
    const logo = text(card.logo);
    const eventType = text(card.eventType);
    const industry = text(card.industry);
    if (!name || !logo || !isEventType(eventType) || !isIndustry(industry)) return [];
    const attendance = Number(card.attendance);
    return [
      {
        id: `${i}-${name}`,
        name,
        logo,
        eventType,
        industry,
        location: text(card.location) || undefined,
        attendance: attendance > 0 ? Math.round(attendance) : undefined,
        video: text(card.video) || undefined,
      },
    ];
  }
);

/** Only the options some card uses, in the lists' order. */
export const usedEventTypes = eventTypes.filter((t) => wallEvents.some((e) => e.eventType === t));
export const usedIndustries = industries.filter((i) => wallEvents.some((e) => e.industry === i));
