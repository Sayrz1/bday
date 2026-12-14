/* =========================================================
   EDIT ME: everything personal lives here
   ========================================================= */
const CONFIG = {
  age: 23,
  // The reward menu: three kinds of British dessert. Each "q" opens a Google Maps search near wherever she is.
  pudding: [
    { name: "Sticky toffee pudding", note: "Warm date sponge drowned in toffee sauce. Custard or ice cream? Both. It's your birthday.", area: "best in a cosy pub", q: "sticky toffee pudding near me" },
    { name: "Apple crumble & custard", note: "Buttery crumble on soft apples, with a jug of custard all to yourself.", area: "any proper Sunday roast spot", q: "apple crumble dessert near me" },
    { name: "Bread & butter pudding", note: "Golden on top, soft in the middle, a little bit of nutmeg. Underrated.", area: "old-school cafés and pubs", q: "bread and butter pudding near me" },
    { name: "Treacle tart", note: "Golden syrup in a crisp pastry case. Very sweet, very worth it.", area: "bakeries and tearooms", q: "treacle tart near me" },
  ],
  tea: [
    { name: "Scones, jam & clotted cream", note: "Jam first or cream first? We can argue about it over tea.", area: "a tearoom with mismatched cups", q: "cream tea near me" },
    { name: "Victoria sponge", note: "Two soft layers, jam and cream in the middle. A classic for a reason.", area: "any good tearoom", q: "victoria sponge cake near me" },
    { name: "Bakewell tart", note: "Almond sponge, raspberry jam and a cherry on top.", area: "bakeries and tearooms", q: "bakewell tart near me" },
    { name: "The full afternoon tea", note: "Tiny sandwiches, cakes on a tiered stand and endless tea. Dress up for it.", area: "a fancy hotel, obviously", q: "afternoon tea near me" },
  ],
  // option C is a quick pick from a grid. The first two are the top picks
  sweets: ["Eton mess", "Banoffee pie", "Millionaire's shortbread", "Knickerbocker glory"],
  // Al-Ahli players in the CEO scene (2026-27 squad). Order: shooter, keeper, passer, passer
  squad: [
    { num: 17, name: "TONEY", skin: "#6B4430", style: "buzz", beard: "full" },
    { num: 16, name: "MENDY", skin: "#4A2E22", style: "bald", beard: "full", gk: true, captain: true },
    { num: 28, name: "DEMIRAL", skin: "#E2B48C", style: "slick", beard: "full" },
    { num: 9, name: "AL-BURAIKAN", skin: "#C68E62", style: "short", beard: "light" },
  ],
  chips: [["my favourite person", "🤍"], ["the kindest heart i know", "🫶"], ["my favourite sister", "💗"],
    ["my built-in best friend", "👯‍♀️"], ["best hugs in the country", "🤗"], ["chief dessert critic", "🍰"],
    ["patient (puts up with me)", "😇"], ["proper Ahlawi", "💚"], ["cutie patootie", "🎀"], ["future CEO", "👑"],
    ["my partner in crime", "😎"], ["main character energy", "🎬"]],
  // stingy on purpose: 1-10 for good behaviour, thousands off for bad. The running total never drops below 0
  points: [
    ["best hugs", 3],
    ["funniest voice notes", 2],
    ["puts up with the queen 👑", 5],
    ["stole my hoodie (again)", -1000],
    ["got born today. iconic.", 1],
  ],
  // The letter, one entry per page. A line is a string, or { t, big | shout | wave }.
  // wave: they wave at each other when the line appears. *word* shows as emphasis.
  // him: what the birthday girl says after reading that page.
  letter: [
    { him: "the biscuits were MINE 😤", lines: [
      { t: "Happy birthday to my favourite person in the whole world. The day you were born, I got a best friend for life without even having to look for one.", big: true },
      "Being your sister is the best thing that's ever happened to me. You've been there for every phase: the embarrassing ones, the dramatic ones, and the ones we've agreed never to bring up again.",
      "You're who I text first when something good happens, and who I call when something goes wrong. You've never once made me feel silly for either.",
      "Thank you for the late-night talks, the jokes nobody else understands, and for always stealing the last biscuit. I've forgiven you. Mostly.",
      { t: "So here's a little wave, from me to you. 👋", wave: true },
    ] },
    { lines: [
      { t: "I'M SO PROUD OF YOU.", shout: true },
      "Watching you grow into who you are has been my favourite thing to see. You're kind and funny, you're braver than you give yourself credit for, and every room gets warmer when you walk in.",
      "I don't say it enough (I'm too busy annoying you), but I love you so, so much. Whatever happens, I'm in your corner: to rant to, to cry with, to plot with, and to tell you when there's something in your teeth.",
      "This year, go after the things that scare you a little. Worst case, you get a no. Best case, you get a story. And if anyone is ever unkind to you, they'll have me to deal with. 😤",
      "Never stop being *you*. You're my favourite person, and you're stuck with me forever. ✨",
      { t: "Love you to the moon and back, sis 🤍", big: true },
    ] },
  ],
  signature: "Love you always, Princess Sama",
  blessing: [
    "Happy birthday 🤍",
    "May your life be filled with blessings,",
    "and may you keep achieving everything you set your heart on.",
    "I pray God makes every path easy for you",
    "and gets you exactly where you want to be.",
    "always and forever, your sister ✨",
  ],
};
