export default {
  slug: 'it-support',
  subject: 'it-networking',
  status: 'live',
  title: 'IT support',
  level: 'High school, grades 9 to 12',
  summary: 'Work the bench at a repair shop: take desktop PCs that customers bring in broken, find what is wrong and fix it.',

  overview: [
    'Students learn hardware support the way a technician does: with a broken PC in front of them. Each job starts with what the customer says, and the PC goes on a workbench, a simulated desktop that students turn around, open up, cable, power on and fix.',
    'The workbench behaves like a real machine. A part that does not fit is refused, with the reason. A build that fits but is wrong starts as far as a real one would and then stops, with a debug light, a beep code or a message on the monitor to read. Nothing tells students the cause: they find it from the symptom, the board\'s manual and the cables.',
    'Every bench scores itself. Hints are there when a student is stuck and each one costs a little, and so does swapping out a part that was working.',
  ],
  outcomes: [
    'Name the parts of a desktop PC and say what each one does.',
    'Use a motherboard\'s manual: memory slot order, debug lights and beep codes.',
    'Work a PC that will not start from the symptom to the cause: no power, no picture, no drive to start from.',
    'Check a cable at both ends before replacing a part.',
    'Tell a customer in plain words what was wrong and what was done.',
  ],
  prerequisites: 'None.',
  story: 'You are the new tech at Wyzcon Repair, a small shop where people bring PCs that stopped working. Ms. Ada runs it. Every job is a customer, a note about what went wrong, and a machine on your bench.',

  journeys: [
    {
      id: 'the-bench',
      title: 'The bench',
      goal: 'Take a desktop PC that will not start to one that does, and say why it failed.',
      story: 'Your first weeks at the shop: fix what comes in, then build one from the box.',
      chapters: [
        { chapter: 'three-pcs-that-wont-start', beat: 'Day one. Three PCs on the benches: one silent, one beeping, one that cannot find its drive.' },
        { chapter: 'build-it-from-the-box', beat: 'A customer wants a new desktop, and the parts are on the shelf.' },
        { chapter: 'it-keeps-shutting-down', beat: 'It starts, and then it switches itself off.' },
      ],
    },
  ],
};
