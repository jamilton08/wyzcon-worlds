export default {
  slug: 'game-design-python',
  subject: 'computer-science',
  status: 'live',
  title: 'Game design with Python',
  level: 'High school, beginners welcome',
  summary: 'Python through how games work underneath: save files, databases and enemy AI. Each chapter ends with a file students take home.',

  overview: [
    'Every game students play is built on a few ideas: it remembers, it keeps tables, and its enemies make choices. Each chapter starts with a small game, opens it up, and has students write the Python that runs it.',
    'Students build with blocks first and watch them turn into Python, then edit the Python directly and fix real bugs. Each chapter ends with a .py file (and in Stat Check, a database) to keep.',
  ],
  outcomes: [
    'Write functions and conditionals that run a game\'s rules.',
    'Keep a game\'s state in a dict and save it as JSON.',
    'Build tables and query them with SELECT, WHERE and JOIN.',
    'Write an enemy as a state machine that senses, thinks and acts.',
    'Find and fix bugs caused by shared data.',
  ],
  prerequisites: 'None.',
  story: 'Three small games, opened up one at a time.',

  journeys: [
    {
      id: 'under-the-hood',
      title: 'Under the hood',
      goal: 'Explain, in Python, how a game remembers, stores and decides.',
      story: 'A dungeon game that has to remember, an RPG that turns out to be a database, and a castle guard that has to think.',
      chapters: [
        { chapter: 'save-point-build-a-game', beat: 'Build a dungeon game that can save and load, then fix two save bugs.' },
        { chapter: 'stat-check-game-database', beat: 'The RPG is a database. Build its tables and query it.' },
        { chapter: 'smart-moves-game-ai', beat: 'Give the castle guard a brain, then try to sneak past it.' },
      ],
    },
  ],
};
