/**
 * Mathematics chapters. See src/data/chapters/it-networking.js for what each field means.
 *
 * Nothing here is built yet. These are the first Algebra I chapters on the map, taken from
 * the topics of the YABC lessons. Rebuild them fresh as Wyzcon worlds; do not copy YABC files.
 */

export default [
  {
    slug: 'reading-an-equation',
    subject: 'mathematics',
    status: 'live',
    file: 'mathematics/reading-an-equation',
    resources: [
      { file: 'lecture.html', title: 'Lecture slides: terms and coefficients, and a balance scale the class solves together', kind: 'lecture' },
      { file: 'answer-key.html', title: 'Answer key, by stop, with the fair moves for each order', kind: 'key' },
    ],
    title: 'Terms that move: reading an equation',
    kind: 'walk',
    minutes: 50,
    summary: 'Read a supplier\'s note as an equation, then solve it on a balance scale: whatever you take off one pan, you take off the other.',
    about: 'Opening day at a dry goods shop, and the supplier\'s sacks of beans have no weight on them. Students read the delivery note as an equation, 3x + 5 = 20, and name its terms, coefficient and constant. Then three orders go on the shop\'s balance scale, where a sack is x and a block is 1 lb. Students walk to each pan and take blocks or sacks off; the beam tips until they do the same to the other side. At the post they split both pans into equal groups. Every move that levels the scale again is written to a step log the teacher sees, and a lucky guess is logged as one. The last shipment is too big for the scale, so they write each step as an equation and price the sack.',
    skills: ['Terms, coefficients and constants', 'Writing an equation from words', 'Doing the same to both sides', 'Subtracting from both sides', 'Dividing both sides', 'Explaining each step', 'Two-step equations'],
    standards: ['AI-A.SSE.1a', 'AI-A.REI.1a', 'AI-A.REI.3'],
  },
  {
    slug: 'the-distributive-property',
    subject: 'mathematics',
    status: 'planned',
    title: 'The distributive property',
    kind: 'walk',
    summary: 'The number outside multiplies every term inside. See it with an area model, then solve equations with parentheses.',
    standards: ['AI-A.SSE.1a', 'AI-A.REI.3'],
  },
  {
    slug: 'solving-linear-equations',
    subject: 'mathematics',
    status: 'planned',
    title: 'Solving linear equations',
    kind: 'walk',
    summary: 'Two-step equations, variables on both sides, and the two odd cases: no solution and every number.',
    standards: ['AI-A.REI.1a', 'AI-A.REI.3', 'AI-A.CED.1'],
  },
  {
    slug: 'linear-inequalities',
    subject: 'mathematics',
    status: 'planned',
    title: 'Linear inequalities',
    kind: 'walk',
    summary: 'The same moves as equations, plus the one rule that flips the sign. Graph every answer on a number line.',
    standards: ['AI-A.REI.3', 'AI-A.CED.1'],
  },
  {
    slug: 'systems-of-equations',
    subject: 'mathematics',
    status: 'planned',
    title: 'Two vendors: systems of equations',
    kind: 'walk',
    summary: 'Two prices, one decision. Find where two lines meet, on a graph and by substitution.',
  },
];
