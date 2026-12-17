/** DRAFT. The Algebra I map. Journeys follow IM Algebra 1's seven units. */
export default {
  slug: 'algebra-1',
  subject: 'mathematics',
  status: 'draft',
  title: 'Algebra I',
  level: 'Grade 9, New York Regents',
  summary: 'Algebra I as a story you play through, with every step of every solution checked.',

  overview: [
    'Draft. Each journey is one unit. Students solve inside the world, one move at a time, and the step calculator keeps every move, so the teacher sees how a student got there and not just the answer.',
    'Built to sit beside a core curriculum: the practice, the checked steps and the Regents readiness.',
  ],
  outcomes: [],
  prerequisites: 'Grade 8 math.',
  framework: 'The unit order of IM Algebra 1 (2019 edition), with chapters tagged by the New York State Next Generation Algebra I standards the Regents exam tests.',
  credits: [
    'The unit structure is based on IM® K–12 Math authored by Illustrative Mathematics®, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).',
  ],
  story: 'Idea: you start a small business, and the math is how you run it. Pricing and supplies are linear equations, two competing vendors are a system, and going viral is exponential.',

  // Started, not finished. Check every line against the NYSED Algebra I standards before going live:
  // https://www.nysed.gov/curriculum-instruction/teachers/new-york-state-next-generation-mathematics-learning-standards
  standards: [
    { code: 'AI-A.SSE.1a', text: 'Identify the terms, coefficients and constant term of an expression.' },
    { code: 'AI-A.CED.1', text: 'Create equations and inequalities in one variable to represent a real-world context.' },
    { code: 'AI-A.REI.1a', text: 'Explain each step taken when solving a linear or quadratic equation.' },
    { code: 'AI-A.REI.3', text: 'Solve linear equations and inequalities in one variable.' },
  ],

  journeys: [
    { id: 'one-variable-statistics', title: 'One-variable statistics', story: '', chapters: [] },
    {
      id: 'linear-equations',
      title: 'Linear equations, inequalities and systems',
      goal: 'Solve any linear equation or inequality, and explain every step.',
      story: 'Opening the shop: setting prices, ordering supplies, and choosing between two vendors.',
      chapters: [
        { chapter: 'reading-an-equation', beat: 'The first price tag: the supplier\'s sacks have no weight on them, so you weigh them on the shop\'s balance scale.' },
        { chapter: 'saturday-rush', beat: 'The balloon sale next door: every sack comes in floating, and the Saturday line never ends.' },
        'the-distributive-property',
        'solving-linear-equations',
        'linear-inequalities',
        { chapter: 'systems-of-equations', beat: 'Two vendors want your order.' },
      ],
    },
    { id: 'two-variable-statistics', title: 'Two-variable statistics', story: '', chapters: [] },
    { id: 'functions', title: 'Functions', story: '', chapters: [] },
    { id: 'exponential-functions', title: 'Introduction to exponential functions', story: '', chapters: [] },
    { id: 'quadratic-functions', title: 'Introduction to quadratic functions', story: '', chapters: [] },
    { id: 'quadratic-equations', title: 'Quadratic equations', story: '', chapters: [] },
  ],
};
