/** DRAFT. A sketch to map against; change anything. */
export default {
  slug: 'data-ai-literacy',
  subject: 'data-science',
  status: 'draft',
  title: 'Data and AI literacy',
  level: 'High school',
  summary: 'What data is, how a chart can lie, and what a computer means when it "decides".',

  overview: [
    'Draft. Students start inside games they already know, where every move is data and every enemy is a set of rules, then turn to real data: cleaning it, charting it and questioning what it claims.',
  ],
  outcomes: [
    'Explain how a program stores and looks up data.',
    'Clean a messy table before counting anything.',
    'Spot a misleading chart and say what makes it misleading.',
    'Explain what "AI" means for a given program, and what it does not mean.',
  ],
  story: '',

  journeys: [
    {
      id: 'every-game-is-data',
      title: 'Every game is data',
      story: 'Two chapters borrowed from computer science: the RPG that is a database, and the guard that "thinks".',
      chapters: ['stat-check-game-database', 'smart-moves-game-ai'],
    },
    {
      id: 'clean-it-question-it',
      title: 'Clean it, then question it',
      story: '',
      chapters: ['messy-spreadsheet', 'chart-that-lies'],
    },
  ],
};
