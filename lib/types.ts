export interface Person {
  id: string;
  name: string;
  church: string;
  city: string;
  phone: string;
  email: string;
  instagram: string; // stored bare, no leading @
  spouseId: string | null;
  pendingSpouseName: string | null; // held when the named spouse hasn't joined yet
  lat: number | null;
  lng: number | null;
  photo: string | null; // media key for the 1024px derivative
  photoThumb: string | null; // media key for the 256px derivative
  claimToken: string | null; // secret issued on join so the same phone can edit
  createdAt: number;
}

export interface WallPhoto {
  id: string;
  by: string;
  media: string; // media key for the 1024px derivative
  createdAt: number;
}

export interface ScheduleItem {
  time: string;
  title: string;
  where: string;
}

export interface ScheduleDay {
  day: string;
  date: string;
  items: ScheduleItem[];
}

export interface Camp {
  token: string;
  name: string;
  dateLabel: string;
  people: Person[];
  photos: WallPhoto[];
  schedule: ScheduleDay[];
  scheduleSeeded?: boolean; // true once the one-time schedule backfill has run
  missing: { name: string }[];
  organizers: string[]; // email addresses granted the organizer view
}

/** Shape returned to the client (no claim tokens leak here). */
export interface PublicPerson {
  id: string;
  name: string;
  church: string;
  city: string;
  phone: string;
  email: string;
  instagram: string;
  spouseId: string | null;
  spouseName: string | null;
  lat: number | null;
  lng: number | null;
  photo: string | null;
  photoThumb: string | null;
}
