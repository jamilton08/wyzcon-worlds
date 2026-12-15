export default {
  slug: 'game-math',
  subject: 'computer-science',
  status: 'live',
  title: 'Game math',
  level: 'High school computer science',
  summary: 'The math every game runs on, learned by walking it: vectors first.',

  overview: [
    'Every game keeps track of where things are and how they move, and it does it with vectors. This course teaches that math inside walkable worlds, then shows it in Python, the way a game programmer meets it.',
    'Students meet each idea as something they do with their character (fly a shuttle, push an arrow, walk a trail), then read and write it as numbers, then as code.',
  ],
  outcomes: [
    'Tell a vector from a segment, and say when two arrows are the same move.',
    'Read and write a move as ⟨x, y⟩, and find its length.',
    'Add moves tip to tail, scale them, and turn them around.',
    'Store a trail as a Python list of tuples and add it up in a loop.',
    'Find the move between two points, and move things a velocity every tick.',
    'Normalize a direction so a diagonal moves no faster than a straight line.',
  ],
  prerequisites: 'Comfortable with negative numbers. Some Python helps but is not needed.',
  story: 'A colony ship comes down from orbit to an Earth with no map, and everything the settlers do gets logged as moves.',

  journeys: [
    {
      id: 'vectors',
      title: 'Vectors',
      goal: 'Read, write, add and scale moves, then make things move with them, on a grid and in Python.',
      story: 'The settlers land and start logging how everyone moves.',
      chapters: [
        { chapter: 'first-landing-vectors', beat: 'The shuttle comes down by the numbers, and the colony logs its first trail.' },
        { chapter: 'rover-trials', beat: 'The first rovers drive the vectors: B − A, velocity every tick, and the diagonal bug, built on the grass and coded in Python.' },
      ],
    },
  ],
};
