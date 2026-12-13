/**
 * THE CATALOG. One place lists every world the site shows.
 *
 *   TRACKS → units → worlds
 *
 * A world's page is /worlds/<track slug>/<world slug>, and its file is
 * public/world-files/<track slug>/<world slug>.html (one self-contained HTML file).
 * Its card picture is public/shots/<world slug>.jpg.
 *
 * To add a world: put the file in place (scripts/port-lesson.mjs does that for a TechHub
 * lesson), add an entry to a unit below, add a screenshot, then run `npm run check`.
 *
 * Worlds in a unit are listed in the order a class would do them. `series: true` on a
 * unit means that order matters (each one builds on the one before), so the site numbers them.
 */

export const KINDS = {
  walk: { label: 'Walkable world', blurb: 'Make a character and walk the map. The work happens at desks, racks and doors.' },
  lab: { label: 'Lab', blurb: 'One screen of hands-on work: cable it, configure it, code it, fix it.' },
};

export const TRACKS = [
  {
    slug: 'networking',
    title: 'Networking and security',
    blurb: 'Home and small-office networks from the first cable to a locked-down camera system, then a forensics case.',
    units: [
      {
        id: 'home-networks',
        title: 'Home networks',
        series: true,
        blurb: 'Four jobs for two families. Each one is harder than the last and reuses nothing you can copy.',
        worlds: [
          {
            slug: 'home-network-setup',
            title: 'Set up the Rivera home network',
            kind: 'lab',
            minutes: 50,
            summary: 'Cable a modem, router and switch for a family that just moved in, set up Wi-Fi and DHCP, then fix four service calls.',
            about: 'A family just moved in and the internet company left the modem on the floor. Students cable the modem, router, office switch and devices, find the router at its address and change the factory password, then configure it through its admin page: the Wi-Fi name and password, the DHCP pool and what it has to leave out, and a reservation so the printer always gets the same address. Four service calls follow: a laptop with a 169.254 address, a printer that moved, a PC on the wrong network and a chewed cable. It ends with five questions on IP addresses and ranges.',
            skills: ['Cabling: modem, router, switch', 'Wi-Fi name and WPA password', 'DHCP pool and reservations', 'Reading ipconfig', 'Troubleshooting from evidence'],
          },
          {
            slug: 'home-network-setup-2',
            title: 'The Riveras bought a house',
            kind: 'lab',
            minutes: 60,
            summary: 'Two rooms, a managed switch in each, a guest network and a new subnet. Then five service calls, including a broadcast storm.',
            about: 'The harder sequel. Two rooms have their own cable runs and a managed switch each, there are six wired devices and a guest network, and the subnet is new (192.168.10.x) so nothing can be copied from last time. Students plan the address space in zones, add three reservations, then configure each switch: a name, a fixed management address, the gateway and loop protection. Five service calls come with the evidence: a dead room, a broadcast storm, an IP address conflict, a laptop that can print but cannot get online, and a party that empties the DHCP pool.',
            skills: ['Planning an address space', 'Managed switches', 'Guest networks and isolation', 'Loops and broadcast storms', 'IP conflicts and DHCP leases'],
          },
          {
            slug: 'manolo-house-network',
            title: "OG Manolo's house: wire the whole thing",
            kind: 'walk',
            minutes: 60,
            summary: 'Walk the house and wire it room by room: the closet, the office, the living room. Day two brings five service calls.',
            about: "This time students walk the house. They make a character, ring Manolo's bell, and cable the closet (modem, router, two wall jacks), then the office and the living room, each with its own switch. They find the router's page from the office PC, set up Wi-Fi with a guest network, the address plan, the pool and three reservations, then plug a laptop into each managed switch to give it a name, a fixed address and loop protection. On day two there are five service calls, each in the room where it is happening, then six questions on the porch.",
            skills: ['Cable runs and wall jacks', 'Router and switch setup', 'Guest Wi-Fi', 'Static and reserved addresses', 'Troubleshooting on site'],
          },
          {
            slug: 'manolo-squishy-mafia',
            title: "OG Manolo's house 4: the Squishy Mafia",
            kind: 'walk',
            minutes: 75,
            summary: 'Someone is trying the camera login. Find the five holes, buy the right gear on a budget, and lock the house network down.',
            about: 'A gray van has been across the street for three days, something tried the camera recorder\'s login 400 times last night, and the tablet keeps joining a second "Casa Manolo". Students walk the house and the block, read the evidence and name the five holes. Then they drive to the store, buy the right gear under $350, and bring it home: cable the camera rack, give the switch a fixed address and a cameras VLAN, close the port forwards, UPnP and remote admin on the router, build an isolated cameras network and move the Wi-Fi to WPA3. They harden the recorder, set up a nightly backup, check it with SHA-256, and get the tablet off the evil twin.',
            skills: ['Port forwards, UPnP and remote admin', 'VLANs and network isolation', 'PoE switches', 'Evil twin Wi-Fi', 'Backups and hash checks', 'Working to a budget'],
          },
        ],
      },
      {
        id: 'digital-forensics',
        title: 'Digital forensics',
        series: false,
        blurb: 'Evidence, handled the legal way.',
        worlds: [
          {
            slug: 'seized-drive-forensics',
            title: 'The Seized Drive: a digital forensics case',
            kind: 'lab',
            minutes: 50,
            summary: 'Patient records were stolen from a clinic. Keep the chain of custody, prove your copy with hashes, read the logs and write the findings.',
            about: 'The hacker has been caught, and now students have to prove it the legal way. He stole patient records from the Northside Clinic, and they have his seized laptop and a signed warrant. They keep the chain of custody, prove their forensic copy is exact with SHA-256 hashes, read the logs, catch the file whose hash gives it away, trace where 48 MB left the network, put the events in order, and close the case with a findings report they can download. There is no hacking back, and the victims\' data is never shown.',
            skills: ['Chain of custody', 'SHA-256 and integrity', 'Reading access logs', 'Public and private addresses, WHOIS', 'Building a timeline', 'Writing a findings report'],
          },
        ],
      },
    ],
  },
  {
    slug: 'computer-science',
    title: 'Computer science',
    blurb: 'Python through the thing students already care about: how games work underneath.',
    units: [
      {
        id: 'game-design-python',
        title: 'Game design with Python',
        series: true,
        blurb: 'Three labs. Each one ends with a Python file the student takes home.',
        worlds: [
          {
            slug: 'save-point-build-a-game',
            title: 'Save Point: build a game that remembers',
            kind: 'lab',
            minutes: 60,
            summary: 'Build a dungeon game from blocks, watch each rule turn into Python, then save it, load it and fix two real save bugs.',
            about: 'Students build a dungeon game from drag-and-drop pieces, snap rule blocks onto them, and watch every rule turn into a Python function they can edit. They play it while the whole game shows up as one state dict, then save, quit, load, and change a save file by hand. They fix two real save bugs in Python (a quick save that shares memory, and an infinite-coin glitch), write the rulebook, and take the game home as a .py file.',
            skills: ['Functions and conditionals', 'State as a dict', 'JSON save files', 'Copies and references', 'Debugging'],
          },
          {
            slug: 'stat-check-game-database',
            title: 'Stat Check: every game is a database',
            kind: 'lab',
            minutes: 60,
            summary: 'Play an RPG while watching every read and write, build its tables, then query the game with SELECT, WHERE and JOIN.',
            about: 'The follow-up to Save Point. Students play a small RPG while watching every read and write it makes, then build the monster and stage tables themselves, write one rule function that works for every row, and query the game with SELECT, WHERE and JOIN. They fix two real bugs (goblins that share one body, and a free potion), sketch the tables for a game of their own, and take the game home as a Python file and a SQL database.',
            skills: ['Tables, rows and columns', 'SELECT, WHERE and JOIN', 'INSERT and UPDATE', 'One function for every row', 'Debugging shared data'],
          },
          {
            slug: 'smart-moves-game-ai',
            title: 'Smart Moves: build a game AI',
            kind: 'lab',
            minutes: 60,
            summary: 'Give danger a number, score every move and pick the best one. Then code a castle guard and try to sneak past it.',
            about: 'Every enemy that ever chased a player was a few lines of code answering two questions: what can I sense, and where should I go? Students start where game AI started, then build a brain for a small robot: give danger a number, write if / elif / else rules, score every possible move and pick the best one. They code a castle guard that switches between patrol, chase, search and flee, then try to sneak past it. They decide how intelligent it really is, design an AI character of their own, and take the brain home as a Python file.',
            skills: ['if / elif / else', 'Scoring moves', 'State machines', 'Sense, think, act', 'What "AI" means in a game'],
          },
        ],
      },
    ],
  },
];

/** What is coming, shown on the home page. Keep this honest: move a line out when it ships. */
export const COMING = [
  { title: 'Algebra I', text: 'Walkable worlds with checked steps and a step-by-step calculator.' },
  { title: 'More tech worlds', text: 'The networking, security and computer science tracks keep growing.' },
];

/** The four worlds shown first on the home page. They are also the four doors in public/town.html. */
export const FEATURED = ['home-network-setup', 'manolo-house-network', 'seized-drive-forensics', 'save-point-build-a-game'];

/* ---------- helpers ---------- */

export const worldHref = (track, world) => `/worlds/${track.slug}/${world.slug}`;
export const worldFile = (track, world) => `/world-files/${track.slug}/${world.slug}.html`;
export const worldShot = (world) => `/shots/${world.slug}.jpg`;

/** Every world, flat, with its track and unit and its number in a series. */
export function allWorlds() {
  const out = [];
  TRACKS.forEach((track) => track.units.forEach((unit) => unit.worlds.forEach((world, i) => {
    out.push({ track, unit, world, number: unit.series ? i + 1 : null });
  })));
  return out;
}

export function findWorld(trackSlug, worldSlug) {
  const track = TRACKS.find((t) => t.slug === trackSlug);
  if (!track) return null;
  for (const unit of track.units) {
    const i = unit.worlds.findIndex((w) => w.slug === worldSlug);
    if (i >= 0) {
      return {
        track, unit, world: unit.worlds[i],
        number: unit.series ? i + 1 : null,
        prev: unit.worlds[i - 1] || null,
        next: unit.worlds[i + 1] || null,
      };
    }
  }
  return null;
}

export const totalMinutes = () => allWorlds().reduce((n, x) => n + x.world.minutes, 0);
