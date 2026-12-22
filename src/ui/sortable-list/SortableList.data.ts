export interface Playlist {
  id: string;
  name: string;
  tracks: number;
}

export const PLAYLISTS: Playlist[] = [
  { id: "p1", name: "Morning focus", tracks: 42 },
  { id: "p2", name: "Road trip 2026", tracks: 118 },
  { id: "p3", name: "Late-night jazz", tracks: 63 },
  { id: "p4", name: "Workout: tempo runs", tracks: 35 },
  { id: "p5", name: "Sunday cooking", tracks: 77 },
];

export function move<T>(list: T[], from: number, to: number): T[] {
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
