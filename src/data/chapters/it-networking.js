/**
 * CHAPTERS: one entry per world or lab. A chapter can sit in any number of courses;
 * courses point at it by its slug (see src/data/courses/).
 *
 * A live chapter is built: its file is public/world-files/<file>.html and its card picture
 * is public/shots/<slug>.jpg. `file` is also what an assignment stores, so never change it
 * for a chapter that teachers may already have assigned.
 *
 * A planned chapter is on the map but not built yet. It needs only slug, subject,
 * status: "planned", title, kind and summary. It shows up only where a course that
 * students can see lists it (marked "Coming"), and everywhere when drafts are shown.
 *
 * A draft chapter is a world being built. It has a file but no card picture yet, and
 * students never see it: it shows only in `npm run dev`, or on the site after ?drafts=1.
 * `npm run new-world` makes one. Set status: 'live' (with minutes, about, skills and a
 * card picture) when it is ready.
 *
 * Optional on any chapter: standards (codes from a course's standards list).
 */

export default [
  {
    slug: 'home-network-setup',
    subject: 'it-networking',
    status: 'live',
    file: 'networking/home-network-setup',
    title: 'Set up the Rivera home network',
    kind: 'lab',
    minutes: 50,
    summary: 'Cable a modem, router and switch for a family that just moved in, set up Wi-Fi and DHCP, then fix four service calls.',
    about: 'A family just moved in and the internet company left the modem on the floor. Students cable the modem, router, office switch and devices, find the router at its address and change the factory password, then configure it through its admin page: the Wi-Fi name and password, the DHCP pool and what it has to leave out, and a reservation so the printer always gets the same address. Four service calls follow: a laptop with a 169.254 address, a printer that moved, a PC on the wrong network and a chewed cable. It ends with five questions on IP addresses and ranges.',
    skills: ['Cabling: modem, router, switch', 'Wi-Fi name and WPA password', 'DHCP pool and reservations', 'Reading ipconfig', 'Troubleshooting from evidence'],
  },
  {
    slug: 'home-network-setup-2',
    subject: 'it-networking',
    status: 'live',
    file: 'networking/home-network-setup-2',
    title: 'The Riveras bought a house',
    kind: 'lab',
    minutes: 60,
    summary: 'Two rooms, a managed switch in each, a guest network and a new subnet. Then five service calls, including a broadcast storm.',
    about: 'The harder sequel. Two rooms have their own cable runs and a managed switch each, there are six wired devices and a guest network, and the subnet is new (192.168.10.x) so nothing can be copied from last time. Students plan the address space in zones, add three reservations, then configure each switch: a name, a fixed management address, the gateway and loop protection. Five service calls come with the evidence: a dead room, a broadcast storm, an IP address conflict, a laptop that can print but cannot get online, and a party that empties the DHCP pool.',
    skills: ['Planning an address space', 'Managed switches', 'Guest networks and isolation', 'Loops and broadcast storms', 'IP conflicts and DHCP leases'],
  },
  {
    slug: 'manolo-house-network',
    subject: 'it-networking',
    status: 'live',
    file: 'networking/manolo-house-network',
    title: 'OG Manolo\'s house: wire the whole thing',
    kind: 'walk',
    minutes: 60,
    summary: 'Walk the house and wire it room by room: the closet, the office, the living room. Day two brings five service calls.',
    about: 'This time students walk the house. They make a character, ring Manolo\'s bell, and cable the closet (modem, router, two wall jacks), then the office and the living room, each with its own switch. They find the router\'s page from the office PC, set up Wi-Fi with a guest network, the address plan, the pool and three reservations, then plug a laptop into each managed switch to give it a name, a fixed address and loop protection. On day two there are five service calls, each in the room where it is happening, then six questions on the porch.',
    skills: ['Cable runs and wall jacks', 'Router and switch setup', 'Guest Wi-Fi', 'Static and reserved addresses', 'Troubleshooting on site'],
  },
  {
    slug: 'manolo-squishy-mafia',
    subject: 'it-networking',
    status: 'live',
    file: 'networking/manolo-squishy-mafia',
    title: 'OG Manolo\'s house 4: the Squishy Mafia',
    kind: 'walk',
    minutes: 75,
    summary: 'Someone is trying the camera login. Find the five holes, buy the right gear on a budget, and lock the house network down.',
    about: 'A gray van has been across the street for three days, something tried the camera recorder\'s login 400 times last night, and the tablet keeps joining a second "Casa Manolo". Students walk the house and the block, read the evidence and name the five holes. Then they drive to the store, buy the right gear under $350, and bring it home: cable the camera rack, give the switch a fixed address and a cameras VLAN, close the port forwards, UPnP and remote admin on the router, build an isolated cameras network and move the Wi-Fi to WPA3. They harden the recorder, set up a nightly backup, check it with SHA-256, and get the tablet off the evil twin.',
    skills: ['Port forwards, UPnP and remote admin', 'VLANs and network isolation', 'PoE switches', 'Evil twin Wi-Fi', 'Backups and hash checks', 'Working to a budget'],
  },
  {
    slug: 'past-the-router',
    subject: 'it-networking',
    status: 'live',
    file: 'networking/past-the-router',
    title: 'Past the router: where a click goes',
    kind: 'walk',
    minutes: 55,
    summary: 'Follow one click out of the Riveras\' house: through the router, through DNS, and router by router to a data center in Virginia. Then fix a laptop where nothing loads.',
    about: 'Diego Rivera just started high school and wants to know where his homework goes when he clicks Submit. Students find out by following it. On his laptop they run ipconfig and ping to find the private address and the gateway. In the closet they watch the router rewrite the packet\'s return address (NAT) and read its NAT table. They drive the packet to Parkway Fiber, where the DNS resolver sends them up the path to the root server, the .org servers and example.org\'s own nameserver, then read nslookup. With the address in hand they drive the packet through three routers by reading each router\'s table, down the fiber to a data center in Virginia, and read tracert there: hops, TTL and why distance costs milliseconds. The next morning Diego has typed in a "gaming DNS" and nothing loads, and students work the service call from the evidence. The command prompt is simulated and knows ipconfig, ping, nslookup and tracert.',
    skills: ['Private and public addresses', 'The default gateway', 'NAT and the NAT table', 'DNS: resolver, root, .org, authoritative', 'DNS caching', 'Routing tables and default routes', 'TTL and tracert', 'ipconfig, ping and nslookup', 'Troubleshooting DNS from evidence'],
  },
  {
    slug: 'inside-the-cloud',
    subject: 'it-networking',
    status: 'live',
    file: 'networking/inside-the-cloud',
    title: 'Inside the cloud',
    kind: 'walk',
    minutes: 55,
    summary: 'Sunday night, two minutes before the deadline, the homework site fails for everyone at once. Go behind the data center door: load balancers, scaling, zones, and what the cloud costs.',
    about: 'The sequel to Past the router. At 10:58 PM homework.example.org answers 503 for everyone. Students start at the data center gate and prove with curl, ping and nslookup that the network is fine and the problem is inside. In the operations room the load balancer\'s console shows the story: 192.0.2.20 is a load balancer with four web servers on private addresses behind it, the Sunday rush reached 2,400 requests a second, and health checks took the servers out one by one in a cascade. Students work out the capacity, scale out to the lowest pool that keeps every server under 80% busy, and watch curl come back 200 from a different server each time. Then Ana gives the tour: virtual machines on a rack, hot and cold aisles, batteries and generators. They spread the servers over two availability zones so either building can go dark, think about regions, and finish with the bill: what the rush cost, why companies rent instead of buy, and IaaS, PaaS and SaaS.',
    skills: ['HTTP status codes', 'curl', 'Load balancers and health checks', 'Capacity and cascading failures', 'Scaling out vs up, autoscaling', 'Virtual machines', 'Data center power and cooling', 'Availability zones and regions', 'Cloud costs', 'IaaS, PaaS and SaaS'],
  },
  {
    slug: 'seized-drive-forensics',
    subject: 'it-networking',
    status: 'live',
    file: 'networking/seized-drive-forensics',
    title: 'The Seized Drive: a digital forensics case',
    kind: 'lab',
    minutes: 50,
    summary: 'Patient records were stolen from a clinic. Keep the chain of custody, prove your copy with hashes, read the logs and write the findings.',
    about: 'The hacker has been caught, and now students have to prove it the legal way. He stole patient records from the Northside Clinic, and they have his seized laptop and a signed warrant. They keep the chain of custody, prove their forensic copy is exact with SHA-256 hashes, read the logs, catch the file whose hash gives it away, trace where 48 MB left the network, put the events in order, and close the case with a findings report they can download. There is no hacking back, and the victims\' data is never shown.',
    skills: ['Chain of custody', 'SHA-256 and integrity', 'Reading access logs', 'Public and private addresses, WHOIS', 'Building a timeline', 'Writing a findings report'],
  },
  {
    slug: 'three-pcs-that-wont-start',
    subject: 'it-networking',
    status: 'live',
    file: 'networking/three-pcs-that-wont-start',
    title: 'Three PCs that won\'t start',
    kind: 'walk',
    minutes: 45,
    summary: 'First day at a repair shop. Three desktops came in dead: one silent, one beeping, one with no drive to start from. Fix each on a 3D workbench.',
    about: 'Students walk into Wyzcon Repair on their first day and find three PCs waiting. At the front counter they read what each owner said. Then each PC goes on the workbench, a simulated desktop they can turn around, open up, cable and power on. One beeps three times with a black screen, and the answer is in the motherboard\'s manual. One says it has no bootable device, and a cable has to be followed to its other end. One does nothing at all, and the spare parts in the tray include one that will not help. Hints cost points, and so does swapping out a part that worked. They finish by closing the tickets: what was wrong with each, and what to tell the customer.',
    skills: ['Naming PC parts and what they do', 'Reading a board manual: beep codes and memory slots', 'Following a cable to both ends', 'Diagnosing before replacing', 'Telling a customer what was wrong'],
  },
  {
    slug: 'build-it-from-the-box',
    subject: 'it-networking',
    status: 'planned',
    title: 'Build it from the box',
    kind: 'walk',
    summary: 'A customer orders a new desktop. Build it from the parts on the shelf, in an order that works, and get it to start the first time.',
  },
  {
    slug: 'it-keeps-shutting-down',
    subject: 'it-networking',
    status: 'planned',
    title: 'It keeps shutting down',
    kind: 'walk',
    summary: 'A PC that starts and then switches itself off. Heat, coolers, thermal paste and fans, and how to tell which one it is.',
  },
];
