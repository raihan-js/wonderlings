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
  { id: 'UCLsooMJoIpl_7ux2jvdPB-Q', name: 'Super Simple Songs',region: 'CA', category: 'Songs',    type: 'channel', enabled: true },
  { id: 'UC4NALVCmcmL5ntpV0thoH6w', name: 'LooLoo Kids',       region: 'RO', category: 'Songs',    type: 'channel', enabled: true },
  { id: 'UCDBQdJsUA9i8Had_jXCP0bg', name: 'Pancake Manor',     region: 'AU', category: 'Songs',    type: 'channel', enabled: true },

  // Learning, numbers & exploring
  { id: 'UCPlwvN0w4qFSP1FllALB92w', name: 'Numberblocks',      region: 'UK', category: 'Learning', type: 'channel', enabled: true },
  { id: 'UCoookXUzPciGrEZEXmh4Jjg', name: 'Sesame Street',     region: 'US', category: 'Learning', type: 'channel', enabled: true },
  { id: 'UC5PYHgAzJ1wLEidB58SK6Xw', name: 'Blippi',            region: 'US', category: 'Learning', type: 'channel', enabled: true },
  { id: 'UCdknlZNiH-2VWrvjXkx9dJA', name: 'Pocoyo',            region: 'ES', category: 'Learning', type: 'channel', enabled: true },
  { id: 'UCTl91e4cxOjpphrLuNXVQ2A', name: 'Lingokids',         region: 'US', category: 'Learning', type: 'channel', enabled: true },
  { id: 'UCGwA4GjY4nGMIYvaJiA0EGA', name: 'English Singsing',  region: 'KR', category: 'Learning', type: 'channel', enabled: true },
  { id: 'UCXVCgDuD_QCkI7gTKU7-tpg', name: 'Nat Geo Kids',      region: 'US', category: 'Learning', type: 'channel', enabled: true },

  // Shows & stories (mixed kids shows, all vertical Shorts clips)
  { id: 'UCAJnyTWJPpKXuwgWQDdNWrQ', name: 'Netflix Jr',        region: 'US', category: 'Shows',    type: 'channel', enabled: true },
  { id: 'UCUe6ZpY6TJ0no8jI4l2iLxw', name: 'Nick Jr',          region: 'US', category: 'Shows',    type: 'channel', enabled: true },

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
  { id: 'UC56cowXhoqRWHeqfSJkIQaA', name: 'Bounce Patrol',       region: 'AU', category: 'Songs',    type: 'channel' },
  { id: 'UCAOtE1V7Ots4DjM8JLlrYgg', name: 'Peppa Pig',           region: 'UK', category: 'Shows',    type: 'channel' },
  { id: 'UCULYp1MAJ40W19qcm0FnTEw', name: 'Omar & Hana (English)', region: 'MY', category: 'Islamic', type: 'channel' },
  { id: 'UC4qDWzHgug7clf4-HeGpkpA', name: 'Club Baboo (dinosaurs)',region: 'NL', category: 'Dinosaurs',type: 'channel' },
  // Wildly popular with toddlers but more toy-play / commercial than strictly
  // educational — off by default; a parent can one-tap add them for more volume.
  { id: 'UCk8GzjMOrta8yxDcKfylJYw', name: 'Kids Diana Show',      region: 'UA', category: 'Shows',    type: 'channel' },
  { id: 'UChGJGhZ9SOOHvBB0Y4DOO_w', name: "Ryan's World",         region: 'US', category: 'Shows',    type: 'channel' },
];

// Verified vertical Shorts — instant content on first launch / on web preview
// (browsers block the live YouTube fetch, so the seed is what shows there).
// Every id below is checked to be a TRUE 9:16 vertical (its oardefault.jpg
// exists). Keep it that way when editing — a 16:9 video here shows letterboxed.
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
  { id: 'TFWij-S6vBI', title: "Cookie Monster's Self Portrait", channelName: 'Sesame Street' },
  { id: '2InOz5mOyKM', title: "Who's Package Can This Be?", channelName: 'Sesame Street' },
  { id: '3XdchNfVGXo', title: "Don't Eat the Birthday Cake! 🎂", channelName: 'Sesame Street' },
  { id: 'sZJSqxF_rkA', title: "It's Raining Cookies! 🍪", channelName: 'Sesame Street' },
  { id: 'PySMzpPS7-A', title: 'Go Potty Right Now! 💩🚽', channelName: 'Bebefinn' },
  { id: 'J1N6d1-VFqQ', title: 'Ocean Friends 🐠', channelName: 'Hey Bear Sensory' },
  { id: 'DKO2Grk3NfY', title: 'Say hello to Lemon! 🍋', channelName: 'Hey Bear Sensory' },
  { id: 'mEpjYv59NrM', title: 'Say Hello to Bizzy! 🐝', channelName: 'Hey Bear Sensory' },
  { id: 'nzFKnQcL_NM', title: 'Get Dancing with Baa Baa and Mary! 💃', channelName: 'Mother Goose Club' },
  { id: 'x2nI8d3K35M', title: 'Get on the banana boat! 🍌⛵', channelName: 'Mother Goose Club' },
  { id: 'xIOWrybCfKk', title: "Learn Colors With Music! 🎵🌈", channelName: 'Cocomelon' },
  { id: '2XMT9XZxMjc', title: "Let's Make COOKIES Together! 🍪", channelName: 'Cocomelon' },
  { id: 'nzq_WSGXHKA', title: 'Can you name this vehicle? 🚒', channelName: 'Little Baby Bum' },
  { id: 'pmzyy5fpE3c', title: 'Baby Shark Swim Break 🦈🏝️', channelName: 'Pinkfong · Baby Shark' },
  { id: '-e1gIwYdVKM', title: 'Race with PJ Masks and collect gems! 💎', channelName: 'Netflix Jr' },
  { id: 'fKR2cn3FKKA', title: 'Why is the glacier PINK? 🦩🧊 Octonauts', channelName: 'Netflix Jr' },
  // Pancake Manor (kids songs)
  { id: 'BKapoIk-F6I', title: 'Count to ten with ICE CREAM! 🍦', channelName: 'Pancake Manor' },
  { id: 'fb4ZTYBD8qo', title: 'Show the world your own unique dance! 💃', channelName: 'Pancake Manor' },
  { id: 'n1oHhXEvAH0', title: 'Do You Love Dogs? 🐕❤️', channelName: 'Pancake Manor' },
  { id: '3IKeK4KfVaA', title: 'I Love Dogs 🐶❤️ | Animal Songs for Kids', channelName: 'Pancake Manor' },
  { id: 'Dhr5SEqmtEU', title: 'Old MacDonald Had a Farm! 🐑🐷', channelName: 'Pancake Manor' },
  // English Singsing (English learning)
  { id: '_Ks3bY5Amo8', title: 'Wait for the dino... 🦕', channelName: 'English Singsing' },
  { id: 'gWUAkqukD9s', title: "Let's Sing the ABCs Together 💛", channelName: 'English Singsing' },
  { id: 'v0V3hjZyeS4', title: 'Words beginning with W 🪟🐺', channelName: 'English Singsing' },
  { id: 'ND3FrChTdyw', title: 'Humpty Dumpty 🥚', channelName: 'English Singsing' },
  // Nat Geo Kids (nature & animals)
  { id: 'jDJibsAZhRU', title: '30 Seconds of Baby Emperor Penguins! 🐧', channelName: 'Nat Geo Kids' },
  { id: 'JsfwPDTukJY', title: "Animals, They're Just Like Us! 🐗", channelName: 'Nat Geo Kids' },
  { id: 'jTYhY0uh7QA', title: 'The Eiffel Tower attracts lightning! ⚡ Weird But True', channelName: 'Nat Geo Kids' },
  { id: 'XHnTgBTUnGw', title: "Wackiest Places Around the World 🤣", channelName: 'Nat Geo Kids' },
  // Nick Jr (kids shows)
  { id: 'UcV0PUDMFPo', title: "Let's make a dino cake with PAW Patrol!", channelName: 'Nick Jr' },
  { id: '6hDIExBF5uQ', title: 'Marshall spots some TREATS with his telescope! 🔭', channelName: 'Nick Jr' },
  { id: '7DDvBHwOrzk', title: 'Ryder spots trouble from the Lookout Tower!', channelName: 'Nick Jr' },
  { id: 'Bo_LX8-Vmso', title: 'TOO. MANY. TRIBBLES. 🌽👾', channelName: 'Nick Jr' },
];

// Language guard: South-Asian scripts only (Devanagari…Sinhala, U+0900–U+0DFF).
// Blocks Hindi / Bengali / Tamil / Telugu / etc. Arabic is deliberately allowed.
export const BLOCKED_SCRIPT = /[ऀ-෿]/;

// Bump whenever SEED_VIDEOS / DEFAULT_SOURCES change — invalidates the on-device
// day-cache so users immediately get the new content instead of yesterday's.
export const CONTENT_VERSION = 6;
