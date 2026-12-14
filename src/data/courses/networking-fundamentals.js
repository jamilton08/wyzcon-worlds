export default {
  slug: 'networking-fundamentals',
  subject: 'it-networking',
  status: 'live',
  title: 'Networking fundamentals',
  level: 'High school, grades 9 to 12',
  summary: 'Wire, set up and troubleshoot home networks one house at a time, from a single router to a locked-down camera system.',

  overview: [
    'Students learn networking the way a technician does: on the job. Each chapter is a home with a family, a closet of gear and a list of things that are broken. Students cable it, set up the router and switches, then work the service calls from the evidence in front of them.',
    'The chapters get harder in order and never reuse an answer, so each one has to be worked out fresh. Every chapter ends with a score.',
  ],
  outcomes: [
    'Cable a modem, router, switches and devices into a working network.',
    'Set up Wi-Fi, a guest network, a DHCP pool and address reservations.',
    'Plan an address space and give managed switches fixed addresses.',
    'Find the cause of a network problem from evidence such as ipconfig output.',
    'Close common holes in a home network: port forwards, UPnP, remote admin and weak Wi-Fi.',
  ],
  prerequisites: 'None.',
  story: 'You are the person the neighborhood calls when the internet stops working. It starts with one family\'s new apartment, moves to their new house, and ends at OG Manolo\'s place, where someone is trying to get in.',

  journeys: [
    {
      id: 'home-networks',
      title: 'Home networks',
      goal: 'Build and fix a home network without help.',
      story: 'Four jobs for two families. Each one is bigger than the last, and the last one is a break-in.',
      chapters: [
        { chapter: 'home-network-setup', beat: 'The Riveras just moved in, and the modem is on the floor.' },
        { chapter: 'home-network-setup-2', beat: 'The Riveras bought a house: two rooms, two switches and a new subnet.' },
        { chapter: 'manolo-house-network', beat: 'OG Manolo wants the whole house wired, room by room.' },
        { chapter: 'manolo-squishy-mafia', beat: 'A van has been parked outside for three days, and someone is trying the camera login.' },
      ],
    },
  ],
};
