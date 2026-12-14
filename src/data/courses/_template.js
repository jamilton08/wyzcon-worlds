/**
 * COURSE TEMPLATE. Start a new course with:   npm run new-course -- <slug> <subject> "<Title>"
 * (or copy this file by hand and add it to index.js). This file itself is not listed.
 *
 * A course is a syllabus plus an ordered list of journeys. A journey is one story arc,
 * usually one unit. Its chapters are slugs from src/data/chapters/, and the same chapter
 * can sit in as many courses as you like. Only `slug`, `subject`, `status`, `title`,
 * `summary` and `journeys` are required; leave out anything you don't need yet.
 *
 * status: 'draft' while you are mapping it. Drafts are hidden on the public site and show
 *         in `npm run dev`, or on the live site with ?drafts=1 (?drafts=0 hides them again).
 *         'live' when students may see it. A live course needs at least one built chapter,
 *         and none of its journeys can be empty.
 */
export default {
  slug: 'course-slug',
  subject: 'mathematics',          // a slug from src/data/subjects.js
  status: 'draft',
  title: 'Course title',
  level: 'High school',            // who it is for, in a few words
  summary: 'One sentence for the course card.',

  // The syllabus. Each string in overview is a paragraph.
  overview: ['What the course is and how a class runs through it.'],
  outcomes: ['Something a student can do by the end.'],
  prerequisites: '',
  framework: '',                   // what it follows, shown after "Follows": e.g. 'The unit order of IM Algebra 1'
  credits: [],                     // attribution lines for anything it is based on
  story: '',                       // the story across the whole course

  // The standards the course should cover. Chapters tag codes in their `standards`, and
  // the syllabus shows which standards are covered and which are still open.
  standards: [
    // { code: 'AI-A.REI.3', text: 'Solve linear equations and inequalities in one variable.' },
  ],

  journeys: [
    {
      id: 'first-journey',         // unique inside this course
      title: 'First journey',
      goal: '',                    // what students can do when it ends
      story: '',                   // the arc of this journey
      chapters: [
        // 'chapter-slug',
        // { chapter: 'chapter-slug', beat: 'What happens in the story at this point.' },
      ],
    },
  ],
};
