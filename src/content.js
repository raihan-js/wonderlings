// ---------------------------------------------------------------------------
// Wonderlings content whitelist  — VERTICAL SHORTS edition
//
// The app can ONLY ever show videos from the SOURCES below (plus single videos
// a parent adds by hand). Every source is a hand-picked, Shorts-posting kids
// creator from outside India / Pakistan / Bangladesh. At runtime, each video is
// verified to be a real vertical Short (youtube.com/shorts/<id> stays put for a
// Short but redirects to /watch for a landscape video) — so the feed is all
// vertical reels.
//
// Region safety, two layers:
//   1. Whitelist — only approved creators are ever fetched.
//   2. Language guard (BLOCKED_SCRIPT) — drop titles in South-Asian scripts
//      (Hindi / Bengali / Tamil / Telugu / etc.). NOTE: Arabic is intentionally
//      NOT blocked so that Islamic content (e.g. Kalam Kids) works.
// ---------------------------------------------------------------------------

// Shorts-posting channels, grouped by category. All ON by default.
export const DEFAULT_SOURCES = [
  // Songs & nursery rhymes
  { id: 'UCp5Nhw2YMCMUemXC1oWTkkA', name: 'Super Simple ABCs', region: 'CA', category: 'Songs',    type: 'channel', enabled: true },
  { id: 'UC6zhI71atP7YLoZyIyCIGNw', name: 'Dave and Ava',      region: 'UK', category: 'Songs',    type: 'channel', enabled: true },
  { id: 'UCvksjnr7kInzcIjMpJpqF2A', name: 'Little Angel',      region: 'US', category: 'Songs',    type: 'channel', enabled: true },
  { id: 'UC-cY4X2sLECUhishGNiyofQ', name: 'Bebefinn',          region: 'KR', category: 'Songs',    type: 'channel', enabled: true },
  { id: 'UCQ2FzqIvWSE7ysvL1sLWQ5Q', name: "Gracie's Corner",   region: 'US', category: 'Songs',    type: 'channel', enabled: true },
  { id: 'UCbCmjCuTUZos6Inko4u57UQ', name: 'Cocomelon',         region: 'US', category: 'Songs',    type: 'channel', enabled: true },
  { id: 'UCcdwLMPsaU2ezNSJU1nFoBQ', name: 'Pinkfong · Baby Shark', region: 'KR', category: 'Songs', type: 'channel', enabled: true },
  { id: 'UCKAqou7V9FAWXpZd9xtOg3Q', name: 'Little Baby Bum',   region: 'UK', category: 'Songs',    type: 'channel', enabled: true },
  { id: 'UCJkWoS4RsldA1coEIot5yDA', name: 'Mother Goose Club', region: 'US', category: 'Songs',    type: 'channel', enabled: true },

  // Learning, numbers & exploring
  { id: 'UCPlwvN0w4qFSP1FllALB92w', name: 'Numberblocks',      region: 'UK', category: 'Learning', type: 'channel', enabled: true },
  { id: 'UCoookXUzPciGrEZEXmh4Jjg', name: 'Sesame Street',     region: 'US', category: 'Learning', type: 'channel', enabled: true },
  { id: 'UC5PYHgAzJ1wLEidB58SK6Xw', name: 'Blippi',            region: 'US', category: 'Learning', type: 'channel', enabled: true },

  // Shows & stories (mixed kids shows, all vertical Shorts clips)
  { id: 'UCAJnyTWJPpKXuwgWQDdNWrQ', name: 'Netflix Jr',        region: 'US', category: 'Shows',    type: 'channel', enabled: true },

  // Sensory / calm — gentle, colourful "ASMR"-style visuals for little ones
  { id: 'UCtf9cFBJkHVAf2qMqF01xYg', name: 'Hey Bear Sensory',  region: 'UK', category: 'Sensory',  type: 'channel', enabled: true },

  // Islamic
  { id: 'UCdr_45nR1o2P4ycckLh1xOQ', name: 'Kalam Kids',        region: 'UK', category: 'Islamic',  type: 'channel', enabled: true },

  // Dinosaurs
  { id: 'UCJykHJfN9FHtf79IgYE00zg', name: 'T-Rex Ranch',       region: 'US', category: 'Dinosaurs', type: 'channel', enabled: true },
];

// Extra creators a parent can one-tap add (off by default). Some post mostly
// long videos, so they yield fewer Shorts.
export const SUGGESTED_SOURCES = [
  { id: 'UCG2CL6EUjG8TVT1Tpl9nJdg', name: 'Ms Rachel',            region: 'US', category: 'Learning', type: 'channel' },
  { id: 'UCRFIPG2u1DxKLNuE3y2SjHA', name: 'SciShow Kids',        region: 'US', category: 'Learning', type: 'channel' },
  { id: 'UCXVCgDuD_QCkI7gTKU7-tpg', name: 'Nat Geo Kids',        region: 'US', category: 'Learning', type: 'channel' },
  { id: 'UC56cowXhoqRWHeqfSJkIQaA', name: 'Bounce Patrol',       region: 'AU', category: 'Songs',    type: 'channel' },
  { id: 'UCAOtE1V7Ots4DjM8JLlrYgg', name: 'Peppa Pig',           region: 'UK', category: 'Shows',    type: 'channel' },
  { id: 'UCULYp1MAJ40W19qcm0FnTEw', name: 'Omar & Hana (English)', region: 'MY', category: 'Islamic', type: 'channel' },
  { id: 'UC4qDWzHgug7clf4-HeGpkpA', name: 'Club Baboo (dinosaurs)',region: 'NL', category: 'Dinosaurs',type: 'channel' },
];

// Verified vertical Shorts — instant content on first launch / on web preview
// (browsers block the live YouTube fetch, so the seed is what shows there).
export const SEED_VIDEOS = [
  { id: 'aRGlZev1440', title: 'Can Blippi Get The Mandalorian to Dance? 🕺🤖', channelName: 'Blippi' },
  { id: 'z2Ec6jpd7JI', title: 'Blippi Makes a Paper Bunny DANCE! 🐰', channelName: 'Blippi' },
  { id: 'MROzP5fLI04', title: "Let's Make a DIY T-Rex Dinosaur Cup 🥤 with Blippi! 🦖", channelName: 'Blippi' },
  { id: 'tBRz-_qBey8', title: 'The Veggie Dance with Gracie', channelName: "Gracie's Corner" },
  { id: 'lsf8FR96FuE', title: 'Believe in You — Positive Affirmations', channelName: "Gracie's Corner" },
  { id: 'ZTemICibuf8', title: 'Peekaboo — sing and play', channelName: "Gracie's Corner" },
  { id: 'lEs3FrRsHCo', title: 'Practice letters in a new way!', channelName: 'Super Simple ABCs' },
  { id: 'ennnfUMhflA', title: 'Sing along to the ABC-quacks!', channelName: 'Super Simple ABCs' },
  { id: 'IeBjlZaKK-I', title: 'Make the sounds for g, h, and i 👄', channelName: 'Super Simple ABCs' },
  { id: '2hOAUk-HewY', title: '😄 Yankee Doodle | Nursery Rhymes for Kids', channelName: 'Dave and Ava' },
  { id: 'jcaFtCXg_D8', title: 'The Farmer in the Dell | Nursery Rhymes', channelName: 'Dave and Ava' },
  { id: '27a7awU3PqE', title: 'Number Train Part 2 | Nursery Rhymes', channelName: 'Dave and Ava' },
  { id: 'dPU4IHbAq0E', title: 'Just in time for Ramadan!', channelName: 'Kalam Kids' },
  { id: 'kMJU9GCw7jA', title: 'The perfect activity for Ramadan!', channelName: 'Kalam Kids' },
  { id: 'uS-jkysea1g', title: 'Learning Islam & Arabic for kids', channelName: 'Kalam Kids' },
  { id: 'ASq-vnESptg', title: 'All About Numberblock 2! | Learn to Count', channelName: 'Numberblocks' },
  { id: 'o1Xe4kSqkMo', title: 'Quick Fire Math | Learn to Count for Kids', channelName: 'Numberblocks' },
  { id: '3SPagmUIrK4', title: 'High Five! | Numberblocks Live Stage Show', channelName: 'Numberblocks' },
  { id: 'E3tgag5Zhe8', title: 'Sesame Street Band! 🎹🎷🦆', channelName: 'Sesame Street' },
  { id: 'TFWij-S6vBI', title: "Cookie Monster's Self Portrait", channelName: 'Sesame Street' },
  { id: '2InOz5mOyKM', title: "Who's Package Can This Be?", channelName: 'Sesame Street' },
  { id: '0xGXLBjcMlI', title: 'Help Jill pick the perfect outfit! 👗👑', channelName: 'Little Angel' },
  { id: 'Ut3BkJXFh60', title: "Jill's magic puzzle! 🧩🩷", channelName: 'Little Angel' },
  { id: '2W_isOBEb9c', title: "Let's Style Jill's Yarn Hair! 💇🏻‍♀️", channelName: 'Little Angel' },
  { id: 'N-hgxUXK7tY', title: "Let's Explore the Outdoors! 🦋 Butterflies!", channelName: 'Bebefinn' },
  { id: 'PySMzpPS7-A', title: 'Go Potty Right Now! 💩🚽', channelName: 'Bebefinn' },
  { id: 'IOxEmuKc5hg', title: '1, 2, 3! Count Sea Friends with Bebefinn! 🦈', channelName: 'Bebefinn' },
  { id: '_xc8vkIQWSg', title: 'Blippi Raptor Chase 🦖🦕', channelName: 'T-Rex Ranch' },
  { id: 'zRBc9CWK01o', title: 'T-Rex Stole The Training Guide! 🦖', channelName: 'T-Rex Ranch' },
  { id: 'e-FefANmtEY', title: 'Can You Pass T-Rex Training? 🦕', channelName: 'T-Rex Ranch' },
];

// Language guard: South-Asian scripts only (Devanagari…Sinhala, U+0900–U+0DFF).
// Blocks Hindi / Bengali / Tamil / Telugu / etc. Arabic is deliberately allowed.
export const BLOCKED_SCRIPT = /[ऀ-෿]/;

// Bump whenever SEED_VIDEOS / DEFAULT_SOURCES change — invalidates the on-device
// day-cache so users immediately get the new content instead of yesterday's.
export const CONTENT_VERSION = 4;
