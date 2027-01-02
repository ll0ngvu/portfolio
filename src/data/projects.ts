// Placeholder projects. Replace titles, descriptions, tools and years with your real work.
export type Kind = 'V' | 'S' | 'D';

export interface Project {
  id: string;
  kind: Kind;
  title: string;
  tools: string;
  year: string;
  description: string;
  url?: string;
  source?: string;
  /** Screenshots; the page shows the one that contrasts with the current light/dark mode. */
  image?: { light: string; dark: string; alt: string };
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

// EDIT ME: the first real project. Change any text below.
const cyclingPlanner: Project = {
  id: 'D-03',
  kind: 'D',
  title: 'Cycling Nutrition Planner',
  tools: 'JavaScript / HTML / CSS',
  year: '2026',
  description:
    'A daily nutrition dashboard for cyclists. Choose a rest or training day, describe the ride (session type, start time, duration, optional calorie burn) and it sets calorie and macro targets, with extra fuelling for training, plus meal options and a protein tracker. [Why I built it: add your own words here.]',
  url: 'https://ll0ngvu.github.io/cycling-nutrition-planner/',
  source: 'https://github.com/ll0ngvu/cycling-nutrition-planner',
  image: { light: 'work/cycling-planner-light.png', dark: 'work/cycling-planner-dark.png', alt: 'Cycling Nutrition Planner showing a training-day plan with meals and targets' },
};

const placeholders: Project[] = base.map(([kind, n, year]) => ({
  id: `${kind}-0${n}`,
  kind,
  title: titles[kind],
  tools: tools[kind],
  year,
  description: '[A short plain description of what it is, what it does and how you made it.]',
}));

export const projects: Project[] = [cyclingPlanner, ...placeholders];

export const notes = [
  '[A short note about something you are working on.]',
  '[Something you are listening to or reading.]',
  '[A sketch that failed in an interesting way.]',
  '[Upcoming: a show or release.]',
];
