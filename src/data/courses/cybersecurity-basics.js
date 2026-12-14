export default {
  slug: 'cybersecurity-basics',
  subject: 'it-networking',
  status: 'live',
  title: 'Cybersecurity basics',
  level: 'High school, grades 9 to 12',
  summary: 'Stop an attack on a home network, then prove a data theft the legal way.',

  overview: [
    'Two cases. In the first, students defend a house that someone is trying to break into: they read the evidence, name the holes and close them on a budget. In the second, the attacker has been caught, and students build the case with a chain of custody, hashes, logs and a timeline.',
    'The first chapter is also the last chapter of Networking fundamentals, so a class that took that course can start with the second.',
  ],
  outcomes: [
    'Name the holes in a home network from the evidence, and close them.',
    'Separate devices with VLANs and an isolated network.',
    'Spot an evil twin Wi-Fi network.',
    'Keep a chain of custody and prove a copy is exact with SHA-256.',
    'Read access logs, build a timeline and write a findings report.',
  ],
  prerequisites: 'Comfortable setting up a home router. Networking fundamentals covers it.',
  story: 'First you stop an attack. Then you prove one.',

  journeys: [
    {
      id: 'defend',
      title: 'Defend',
      goal: 'Lock down a home network on a budget.',
      story: 'Someone is trying to get into OG Manolo\'s house through its network.',
      chapters: [
        { chapter: 'manolo-squishy-mafia', beat: 'A gray van, 400 tries at the camera login, and a second "Casa Manolo" on the Wi-Fi.' },
      ],
    },
    {
      id: 'investigate',
      title: 'Investigate',
      goal: 'Prove what happened, the way a court would accept.',
      story: 'The hacker has been caught. Now the evidence has to hold up.',
      chapters: [
        { chapter: 'seized-drive-forensics', beat: 'Patient records left the Northside Clinic, and the suspect\'s laptop is on your desk.' },
      ],
    },
  ],
};
