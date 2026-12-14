export default {
  slug: 'networking-fundamentals',
  subject: 'it-networking',
  status: 'live',
  title: 'Networking fundamentals',
  level: 'High school, grades 9 to 12',
  summary: 'Wire, set up and troubleshoot home networks one house at a time, then follow a click out of the house to see how the internet actually works.',

  overview: [
    'Students learn networking the way a technician does: on the job. Each chapter is a home with a family, a closet of gear and a list of things that are broken. Students cable it, set up the router and switches, then work the service calls from the evidence in front of them.',
    'Then the work leaves the house. The internet journey follows one request from a laptop through the router, DNS and a chain of routers to a data center, with a command prompt for ipconfig, ping, nslookup and tracert.',
    'The chapters get harder in order and never reuse an answer, so each one has to be worked out fresh. Every chapter ends with a score.',
  ],
  outcomes: [
    'Cable a modem, router, switches and devices into a working network.',
    'Set up Wi-Fi, a guest network, a DHCP pool and address reservations.',
    'Plan an address space and give managed switches fixed addresses.',
    'Find the cause of a network problem from evidence such as ipconfig output.',
    'Close common holes in a home network: port forwards, UPnP, remote admin and weak Wi-Fi.',
    'Explain how a request reaches a server: private and public addresses, NAT, DNS and routing.',
    'Use ipconfig, ping, nslookup and tracert to find where a connection breaks.',
    'Explain what the cloud is: load balancers, scaling, availability zones, what it costs, and IaaS, PaaS and SaaS.',
  ],
  prerequisites: 'None.',
  story: 'You are the person the neighborhood calls when the internet stops working. It starts with one family\'s new apartment, moves to their new house, and ends at OG Manolo\'s place, where someone is trying to get in. Then the Riveras\' son asks where his homework goes when he clicks Submit, and you follow it all the way there.',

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
    {
      id: 'the-internet',
      title: 'The internet',
      goal: 'Follow a request from a laptop to a server and back, and find where it breaks.',
      story: 'Diego Rivera wants to know where his homework goes when he clicks Submit. The answer is a long way past the router.',
      chapters: [
        { chapter: 'past-the-router', beat: 'One click, followed out of the house: NAT, DNS and three routers to a data center in Virginia.' },
        { chapter: 'inside-the-cloud', beat: 'Sunday night, two minutes before the deadline, the homework site fails for everyone at once. Go behind the data center door.' },
      ],
    },
  ],
};
