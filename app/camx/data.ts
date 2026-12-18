export const links = [
  'Overview',
  'Platform',
  'Technology',
  'Hardware',
  'Future',
  'FAQ',
  'Contact',
  'Privacy',
];
export const chapters = [
  'Emergence',
  'Product',
  'Architecture',
  'Assembly',
  'Lens',
  'Road',
  'Detection',
  'Evidence',
  'Dashboard',
  'Review',
  'Network',
];
export const stops = [0, 1, 3, 5, 5.8, 6.6, 7.7, 8.8, 10, 12, 13.7];
export const parts = [
  [
    ['OpticalGlass', 'Optical assembly'],
    ['ImageSensor', 'Image sensor'],
    ['AIAccelerator', 'AI accelerator'],
  ],
  [
    ['ComputeBoard', 'Processing board'],
    ['GNSS_M9N', 'GNSS positioning'],
    ['Cellular', 'Cellular link'],
  ],
  [
    ['PowerBoard', 'Power management'],
    ['HeatSink', 'Passive cooling'],
    ['RearCamera', 'Secondary camera'],
  ],
  [
    ['RearCamera', 'Secondary camera'],
    ['BackShell', 'Rear enclosure'],
    ['WindshieldMount', 'Mount'],
  ],
];
export const specs = [
  ['Camera system', 'Dual-camera configuration'],
  ['Processing', 'Raspberry Pi edge prototype'],
  ['AI processing', 'Dedicated accelerator under evaluation'],
  ['Positioning', 'u-blox NEO-M9N GNSS'],
  ['Connectivity', 'Cellular communication'],
  ['Evidence', 'Event-based video extraction'],
  ['Security', 'Planned device authentication and evidence hashing'],
  ['Thermal management', 'Passive cooling'],
];
export const tech = [
  [
    'Number plate recognition',
    'Read a plate in the selected frame and restrict the visible characters.',
  ],
  [
    'Helmet violation detection',
    'Compare the rider’s head region with a helmet outline. Flag uncertain matches for review.',
  ],
  [
    'Traffic signal violation detection',
    'Compare the signal state with the moment the vehicle crosses the stop line.',
  ],
  [
    'Privacy-preserving processing',
    'Mask faces and registrations before sharing a preview.',
  ],
  [
    'Evidence integrity',
    'Compare a clip fingerprint with the one recorded at extraction.',
  ],
  [
    'Duplicate report detection',
    'Group submissions with matching time, location and vehicle details.',
  ],
  [
    'Triple riding detection',
    'Count distinct rider positions on a single two-wheeler.',
  ],
  [
    'Wrong-way driving detection',
    'Compare a vehicle track against the permitted lane direction.',
  ],
  [
    'Lane violation detection',
    'Follow the wheels across a marked lane boundary.',
  ],
  [
    'Geospatial event mapping',
    'Group nearby events to find recurring patterns at junctions.',
  ],
];
export const future = [
  [
    'Insurance assistance',
    'Share a time-limited clip with a claims reviewer with the driver’s permission.',
  ],
  [
    'Accident reconstruction',
    'Align multiple viewpoints on a shared incident timeline.',
  ],
  [
    'Fleet intelligence',
    'Identify routes where drivers repeatedly encounter hazards.',
  ],
  [
    'Road infrastructure monitoring',
    'Locate damaged surfaces and obscured signs from repeated observations.',
  ],
  [
    'Accident hotspot identification',
    'Map clusters of incidents without revealing individual journeys.',
  ],
  [
    'Smart city integration',
    'Help planners compare junction layouts using aggregated events.',
  ],
  [
    'OEM partnerships',
    'Explore integrating event capture into vehicle camera systems.',
  ],
  [
    'Developer APIs and SDKs',
    'Give approved applications scoped access to verified event data.',
  ],
];
export const phases = [
  'AI detection and video upload platform',
  'Dual-camera hardware prototype',
  'Verification and authority pilot',
  'Connected device ecosystem',
  'Road intelligence platform',
];
export const faq = [
  [
    'What is CAMX?',
    'Aarvath’s road intelligence project for Indian roads combines dashcam video, computer vision and human review.',
  ],
  [
    'Can I use my existing dashcam?',
    'The proposed upload platform is designed for existing dashcams. Compatible formats will be confirmed during testing.',
  ],
  [
    'Do I need to purchase CAMX hardware?',
    'No hardware purchase is planned for the upload workflow. The dedicated device would automate capture.',
  ],
  [
    'How does CAMX analyse footage?',
    'Computer vision would track road users and signals across frames and isolate short clips for review.',
  ],
  [
    'How are potential violations verified?',
    'A user would review each flag before submission. Secondary checks would precede any authorised review.',
  ],
  [
    'Can CAMX directly issue a challan?',
    'No. Any enforcement decision belongs to the relevant authority.',
  ],
  [
    'How would the reward system work?',
    'Approved reports could qualify after fine settlement, subject to partnerships and approvals. No payment is guaranteed.',
  ],
  [
    'How is my privacy protected?',
    'The design proposes masking, restricted access and limited retention. These controls still need validation.',
  ],
  [
    'What happens when a report is rejected?',
    'The proposed case tracker would show a reason. Rejected reports would be ineligible for rewards.',
  ],
  [
    'How long would recordings be retained?',
    'The app concept shows seven days of history and three days for review. Evidence retention rules are still being defined.',
  ],
  [
    'When will CAMX be available?',
    'CAMX is in development. No release date has been announced.',
  ],
  [
    'Can fleet operators integrate CAMX?',
    'Fleet tools and APIs are future opportunities. Contact Aarvath to discuss research partnerships.',
  ],
];
export const pipeline = [
  'AI detection',
  'User review',
  'Report submission',
  'Secondary verification',
  'Authority review',
  'Case decision',
  'Settlement',
];
export const modes = ['Waitlist', 'Partnership'];
export const event = [
  'Event ID|CX-041',
  'Category|Possible missing helmet',
  'Time|08:42:16 IST',
  'Location|Junction 04 · Bengaluru',
  'Evidence|Clip extracted',
  'Verification|Awaiting review',
];
