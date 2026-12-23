// Placeholder projects. Replace titles, descriptions, tools and years with your real work.
export type Kind = 'V' | 'S' | 'D';

export interface Project {
  id: string;
  kind: Kind;
  title: string;
  tools: string;
  year: string;
  description: string;
}

const tools: Record<Kind, string> = {
  V: 'p5.js',
  S: 'plugdata / SuperCollider',
  D: 'Python / SQL',
};
const titles: Record<Kind, string> = {
  V: '[Visual project title]',
  S: '[Sound project title]',
  D: '[Data project title]',
};

const base: [Kind, number, string][] = [
  ['V', 4, '2026'], ['S', 3, '2026'], ['D', 2, '2025'], ['V', 3, '2025'],
  ['V', 2, '2025'], ['S', 2, '2025'], ['D', 1, '2024'], ['V', 1, '2024'],
  ['S', 1, '2024'], ['V', 0, '2023'], ['S', 0, '2023'], ['D', 0, '2023'],
];

export const projects: Project[] = base.map(([kind, n, year]) => ({
  id: `${kind}-0${n}`,
  kind,
  title: titles[kind],
  tools: tools[kind],
  year,
  description: '[A short plain description of what it is, what it does and how you made it.]',
}));

export const notes = [
  '[A short note about something you are working on.]',
  '[Something you are listening to or reading.]',
  '[A sketch that failed in an interesting way.]',
  '[Upcoming: a show or release.]',
];
