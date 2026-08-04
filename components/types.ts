export interface ClientPerson {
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

export interface WallPhoto {
  id: string;
  by: string;
  media: string;
}

export interface RosterResponse {
  camp: { name: string; dateLabel: string };
  people: ClientPerson[];
  schedule: ScheduleDay[];
  photos: WallPhoto[];
  missing: { name: string }[];
  meId: string | null;
  isOrganizer: boolean;
}

export function initials(name: string): string {
  return (name || "")
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function firstName(name: string): string {
  return (name || "").split(/\s+/)[0] || "";
}

export function mediaUrl(key: string | null): string | null {
  return key ? `/api/media/${encodeURIComponent(key)}` : null;
}
