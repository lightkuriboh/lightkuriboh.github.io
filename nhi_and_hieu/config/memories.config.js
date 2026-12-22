/**
 * ============================================================================
 *  MEMORIES CONFIGURATION — Photos, Dates & Stories
 * ============================================================================
 *  Add memories in ANY order — the app automatically sorts them chronologically
 *  from NEWEST (top of page) down to EARLIEST (bottom of page) without timezone
 *  drift!
 *
 *  Each memory supports:
 *    - id        (optional) Unique slug; auto-generated if omitted
 *    - date      (required) "YYYY-MM-DD", "YYYY-MM", or "YYYY"
 *    - time      (optional) "HH:MM" tie-breaker for multiple memories on one day
 *    - title     (required) Display heading for this moment
 *    - location  (optional) Place name shown in archival metadata
 *    - mood      (optional) Key from site.config.js -> theme.moods
 *                           ("ember" | "forest" | "ocean" | "amber" | "sakura" | "midnight" | "golden")
 *    - layout    (optional) "auto" | "cinema-wide" | "editorial-left" | "editorial-right" | "polaroid-spread" | "diptych"
 *    - milestone (optional) true to highlight with golden starlight accents
 *    - tags      (optional) Array of strings for instant filtering
 *    - quote     (optional) Highlighted poetic epigraph or remembered line
 *    - story     (required) String or array of paragraphs describing the memory
 *    - photos    (required) Array of image path strings OR objects:
 *                           { src: "./path.jpg", caption: "...", alt: "...", focalPoint: "50% 40%" }
 *
 *  Tip: You can also drop folders into `memories/` and run:
 *       node scripts/sync-memories.mjs
 *       to auto-generate this file from folders!
 */
window.MEMORIES_DATA = [
  // Notice: intentionally slightly shuffled order below to demonstrate
  // automatic chronological sorting (newest first -> earliest last).

  {
    id: "dalat-pine-morning",
    date: "2026-10-24",
    title: "Coffee Above the Pine Mist",
    location: "Da Lat Highlands",
    mood: "forest",
    layout: "polaroid-spread",
    milestone: false,
    tags: ["travel", "autumn", "coffee"],
    quote: "The valley stayed completely silent until the second cup cooled.",
    story: [
      "We woke before six just to watch the silver fog drift slowly between the pines. Wrapped in oversized sweaters on a damp wooden balcony, we let the morning take its time—no alarms, no itinerary, just warm ceramic mugs and the crisp scent of wet cedar.",
      "Later we wandered down a hillside path tangled with hydrangeas and wild yellow blossoms, stopping at a tiny sunlit timber café to jot down small promises for the year ahead.",
    ],
    photos: [
      {
        src: "./assets/samples/2026-10-dalat-pine-mist.jpg",
        caption: "First light over the pine valley — two mugs on the cedar railing.",
        alt: "Wooden highland balcony overlooking a misty pine valley at sunrise with two ceramic coffee cups.",
        focalPoint: "50% 45%",
      },
      {
        src: "./assets/samples/2026-10-dalat-coffee-table.jpg",
        caption: "Linen journal, wildflowers, and sunlit shadows at our corner table.",
        alt: "Sunlit wooden cafe table holding two lattes, an open linen notebook, brass pen, and dried wildflowers.",
        focalPoint: "50% 50%",
      },
      {
        src: "./assets/samples/2026-10-dalat-flower-path.jpg",
        caption: "The winding garden lane we almost missed before heading home.",
        alt: "Winding hillside path lined with pastel hydrangeas and golden wild blossoms under misty autumn hills.",
        focalPoint: "50% 55%",
      },
    ],
  },

  {
    id: "winter-lantern-walk",
    date: "2026-12-18",
    title: "Lanterns After December Rain",
    location: "Old Quarter Promenade",
    mood: "ember",
    layout: "cinema-wide",
    milestone: true,
    tags: ["winter", "night-walk", "milestone"],
    quote: "Every wet cobblestone held a tiny double of the sky.",
    story: [
      "A brief December drizzle cleared just as dusk settled in, turning the narrow street into a quiet mirror of amber silk and gold reflections. Most of the crowds had ducked indoors, leaving the glowing canopy almost entirely to us.",
      "We walked with nowhere urgent to be, laughing at our fogged-up breath and pausing beneath the brightest row of lanterns to remember how grateful we felt to close another year side by side.",
    ],
    photos: [
      {
        src: "./assets/samples/2026-12-winter-lanterns.jpg",
        caption: "Amber paper lanterns glowing over rain-slicked cobblestones at twilight.",
        alt: "Lantern-lit cobblestone street at twilight after rain with warm amber reflections and bokeh lights.",
        focalPoint: "50% 50%",
      },
    ],
  },

  {
    id: "coastal-golden-tide",
    date: "2026-06-14",
    title: "Salt Air & Lavender Tide",
    location: "South Coast Shoreline",
    mood: "ocean",
    layout: "diptych",
    milestone: false,
    tags: ["travel", "summer", "coast"],
    quote: "Shoes in one hand, the last twenty minutes of gold in the other.",
    story: [
      "The afternoon heat finally softened into rose and lavender just as the tide pulled back into a sheet of glass. We left our sandals near the dunes and followed the shoreline until the pier lights blinked awake one by one.",
      "Standing at the end of the wooden boardwalk listening to the slow rhythm of the evening swell felt like pressing pause on the entire rest of the world.",
    ],
    photos: [
      {
        src: "./assets/samples/2026-06-coastal-golden-hour.jpg",
        caption: "Golden hour reflections stretching down the quiet shoreline.",
        alt: "Wide twilight beach coastline with glassy waves reflecting amber and lavender sky and two distant silhouettes.",
        focalPoint: "50% 55%",
      },
      {
        src: "./assets/samples/2026-06-seaside-dusk.jpg",
        caption: "String bulbs flickering awake over the wooden pier at blue hour.",
        alt: "Quiet wooden seaside pier at dusk illuminated by warm string lights above gentle ocean ripples.",
        focalPoint: "50% 45%",
      },
    ],
  },

  {
    id: "rainy-vinyl-dusk",
    date: "2025-11-08",
    title: "Raindrops & Warm Vinyl",
    location: "Corner Listening Bar",
    mood: "amber",
    layout: "editorial-right",
    milestone: false,
    tags: ["quiet-day", "autumn", "music"],
    quote: "Outside, the city blurred into amber sparks; inside, side B played twice.",
    story: [
      "An unexpected November downpour chased us up a narrow staircase into a six-table vinyl bar tucked above the avenue. Rain beaded down the tall panes while the needle crackled softly across an old jazz record.",
      "We barely checked our phones for three straight hours—just trading headphones, sharing spiced cocoa, and watching taillights melt through the glass.",
    ],
    photos: [
      {
        src: "./assets/samples/2025-11-rainy-cafe-window.jpg",
        caption: "City dusk melting through rain-streaked glass from our corner booth.",
        alt: "Cozy dimly lit vinyl cafe looking out through a raindrop-covered window toward glowing city lights at dusk.",
        focalPoint: "50% 45%",
      },
    ],
  },

  {
    id: "april-blossom-canopy",
    date: "2025-04-02",
    title: "Afternoon Beneath Drifting Petals",
    location: "Botanical Park Avenue",
    mood: "sakura",
    layout: "cinema-wide",
    milestone: false,
    tags: ["spring", "quiet-day", "walk"],
    quote: "Whenever a breeze passed, the whole avenue briefly snowed pink.",
    story: [
      "We caught the blossoms on the exact afternoon they began to let go. Every gust sent pale petals spiralling through beams of late sunlight, landing on shoulders, sleeves, and the edges of our cameras.",
      "It was the simplest kind of Sunday—just an unplanned walk that stretched across half the park until the shadows grew long.",
    ],
    photos: [
      {
        src: "./assets/samples/2025-04-spring-blossoms.jpg",
        caption: "Sunlit spring canopy catching drifting petals in late afternoon light.",
        alt: "Sun-drenched park pathway beneath pale pink and ivory spring blossoms with drifting petals in afternoon light.",
        focalPoint: "50% 40%",
      },
    ],
  },

  {
    id: "rooftop-starlight-august",
    date: "2024-08-19",
    title: "Midnight Under Summer Stars",
    location: "Hillside Terrace",
    mood: "midnight",
    layout: "editorial-left",
    milestone: true,
    tags: ["summer", "night-walk", "milestone"],
    quote: "We lost count after the seventh shooting star and started making up constellations.",
    story: [
      "On a clear August night away from city glare, we strung a single line of warm bulbs along the timber terrace, dragged two armchairs toward the open sky, and stayed up far past midnight watching the Perseids.",
      "That was the night we realized how effortless silence feels when you are sitting beside the right person.",
    ],
    photos: [
      {
        src: "./assets/samples/2024-08-rooftop-stargazing.jpg",
        caption: "Fairy lights, a glass lantern, and an indigo sky full of August stars.",
        alt: "Wooden rooftop terrace at midnight under a star-filled sky with warm fairy lights, two armchairs, and a glowing lantern.",
        focalPoint: "50% 40%",
      },
    ],
  },

  {
    id: "first-autumn-bench",
    date: "2023-10-12",
    title: "The Amber Bench Where It Started",
    location: "Old Elm Park Lane",
    mood: "golden",
    layout: "editorial-right",
    milestone: true,
    tags: ["autumn", "milestone", "beginning"],
    quote: "A ten-minute hello that somehow turned into golden hour.",
    story: [
      "What started as a quick afternoon catch-up turned into two hours sitting on a weathered wooden bench beneath tall trees shedding gold across the footpath.",
      "Neither of us knew then that this quiet October lane would become Chapter One of everything we are still building together—but looking back now, the light already felt like a promise.",
    ],
    photos: [
      {
        src: "./assets/samples/2023-10-first-autumn-bench.jpg",
        caption: "Sunbeams across fallen autumn leaves — frame zero of our archive.",
        alt: "Golden-hour autumn park lane covered in amber leaves with a weathered wooden bench in diagonal sunbeams.",
        focalPoint: "50% 55%",
      },
    ],
  },
];
