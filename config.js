// =====================================================
//  PERSONALIZE YOUR GAME HERE
//  Names, colors, and every bit of story text live in this file.
//  In any text you can write {boy}, {girl} or {dog} to use their names,
//  and {left} / {found} / {total} for present counts.
// =====================================================
window.GAME_CONFIG = {
  title: "A Merry Special Christmas For You",
  workSign: "GYM",   // the sign on the building where he starts

  characters: {
    boy: {
      name: "Andy",
      hair: "#3b2417",     // hair color (dark brown)
      beard: "#5b3a26",    // facial hair color
      sweater: "#3a3a44",  // sweater color (black)
      pants: "#2e2e36",    // pants color (black)
      shoes: "#1e1e24",    // shoes color
    },
    girl: {
      name: "Christine",
      hair: "#3b2417",
      sweater: "#b9a3e3",  // light purple
    },
    dog: {
      name: "Lenny",
      // Australian Shepherd: black coat, white chest + paws
      fur: "#3b3542",      // main coat
      furDark: "#27222d",  // ears
      furLight: "#5d5668", // fluffy shine
      muzzle: "#8a8290",   // grey muzzle
    },
  },

  story: {
    // who: "boy", "girl", "dog", or null for narration
    intro: [
      { who: null, text: "Christmas Eve. You just finished your last shift at the gym before the holidays." },
      { who: "boy", text: "Finally! No more spotting people until after Christmas. Time to head home." },
      { who: "boy", text: "I need to pick up some stuff on the way home before dinner." },
      { who: "boy", text: "Oh! Lenny's dog food first. The pet shop's just down the street." },
      { who: null, text: "Tip: get the dog food first, and {dog} will tag along with you for the rest of the trip!" },
      { who: "boy", text: "I can't wait to unwrap presents with my love at midnight for Christmas!" },
      { who: null, text: "Stop by the shops in town. {total} things to get!" },
    ],

    // One message per little present hidden outside, in the order he opens them.
    // (There are 5 P's on the map in map.js.)
    smallPresents: [
    ],

    // ---------- SHOPS ----------
    // Every building can be entered. Each shopkeeper hands him one errand,
    // and each errand counts as a present.
    //   lines: what's said the first time he talks to them (who: "keeper" is the shopkeeper)
    //   gift:  the present text
    //   got:   what's said right after he gets it
    //   after: what they say if he talks to them again
    //   item:  the pixel picture that pops up (drinks, roses, bread, pizza, skullpanda, present, treats)
    // The buildings, in map order (top to bottom). kind picks the room design:
    // bakery, flowers, cafe, blindbox, grocery, music, movies, cards, games or pets. sign is the word on the building.
    shops: [
      {
        item: "game",
        kind: "games", sign: "GAMES", keeper: "Clerk",
        lines: [
          { who: "keeper", text: "Hey! Your copy came in. One Petit Planet!" },
          { who: "boy", text: "Yes! She's been wanting this one for so long." },
        ],
        gift: "A copy of Petit Planet for {girl}!",
        got: [{ who: "boy", text: "Cozy game nights, here we come. I already know she's going to love it." }],
        after: [{ who: "keeper", text: "Enjoy! Merry Christmas!" }],
      },
      {
        item: "drinks",
        kind: "cafe", sign: "CAFE", keeper: "Barista",
        lines: [
          { who: "keeper", text: "One black coffee and one matcha latte, right?" },
          { who: "boy", text: "You know us so well." },
        ],
        gift: "A black coffee for me, and a matcha for {girl}!",
        got: [{ who: "boy", text: "Her matcha, just the way she likes it. This is going to make her smile." }],
        after: [{ who: "keeper", text: "Careful, they're hot! Merry Christmas!" }],
      },
      {
        item: "deck",
        kind: "cards", sign: "CARD SHOP", keeper: "Shop Owner",
        lines: [
          { who: "keeper", text: "There he is! Your Orcust deck is ready. Sleeved and everything." },
          { who: "boy", text: "Galatea, Dingirsu, Longirsu... it's all here. This is beautiful." },
          { who: "keeper", text: "That's a mean deck. Good luck at the next duel!" },
        ],
        gift: "A brand-new Orcust deck from the card shop!",
        got: [{ who: "boy", text: "Sleeved, sorted and ready to duel. Merry Christmas to me too, I guess!" }],
        after: [{ who: "keeper", text: "Come back for locals sometime!" }],
      },
      {
        item: "roses",
        kind: "flowers", sign: "FLORIST", keeper: "Florist",
        lines: [
          { who: "boy", text: "Hi. Can I get a dozen red roses, please?" },
          { who: "keeper", text: "Oh hi, {boy}! I didn't even recognize you in the Santa hat. Here they are." },
          { who: "boy", text: "Yep, it's me! What do I owe you?" },
          { who: "keeper", text: "That'll be eighteen dollars." },
          { who: "boy", text: "Here, keep the change. Hi doggy!" },
          { who: null, text: "(The florist's fluffy little dog wags its tail.)" },
          { who: "keeper", text: "You know, you're my favorite customer." },
          { who: "boy", text: "Thanks a lot. Bye!" },
          { who: "keeper", text: "Bye bye!" },
        ],
        gift: "A dozen red roses for {girl}!",
        got: [{ who: "boy", text: "Twelve perfect red roses. She's going to melt." }],
        after: [{ who: "keeper", text: "Bye bye! Tell her Merry Christmas!" }],
      },
      {
        item: "bread",
        kind: "bakery", sign: "BAKERY", keeper: "Baker",
        lines: [
          { who: "keeper", text: "Merry Christmas! Here to pick up your order?" },
          { who: "boy", text: "Yep! Fresh bread for dinner tonight. The German kind!" },
          { who: "keeper", text: "Dark rye, a bag of warm Brötchen and a big soft pretzel. Fresh out of the oven!" },
        ],
        gift: "Fresh German bread for Christmas dinner: rye, Brötchen and a pretzel!",
        got: [{ who: "boy", text: "Still warm! Now I just have to NOT eat the pretzel on the way home." }],
        after: [{ who: "keeper", text: "Enjoy your Christmas dinner!" }],
      },
      {
        item: "movie",
        kind: "movies", sign: "MOVIES", keeper: "Movie Guy",
        lines: [
          { who: "keeper", text: "Let me guess... picking up a Christmas movie?" },
          { who: "boy", text: "The Nightmare Before Christmas. It's tradition." },
          { who: "keeper", text: "Halloween AND Christmas in one movie. Great choice." },
        ],
        gift: "The Nightmare Before Christmas, for movie night with {girl}!",
        got: [{ who: "boy", text: "Blankets, popcorn, this movie and my love. Perfect Christmas night." }],
        after: [{ who: "keeper", text: "Enjoy movie night! Merry Christmas!" }],
      },
      {
        item: "pizza",
        kind: "grocery", sign: "GROCERY", keeper: "Cashier",
        lines: [
          { who: "keeper", text: "Found everything for tonight?" },
          { who: "boy", text: "Yep! We're making a Margherita pizza for Christmas dinner." },
          { who: "boy", text: "Pizza dough, San Marzano tomatoes, fresh mozzarella, basil and olive oil. That's everything!" },
        ],
        gift: "Margherita pizza ingredients: dough, tomatoes, fresh mozzarella, basil and olive oil!",
        got: [{ who: "boy", text: "Homemade pizza night with my love. Can't wait to make it together!" }],
        after: [{ who: "keeper", text: "Happy holidays! Enjoy the Margherita!" }],
      },
      {
        item: "skullpanda",
        kind: "blindbox", sign: "POP MART", keeper: "Clerk",
        lines: [
          { who: "keeper", text: "Welcome! Want to try your luck with a blind box?" },
          { who: "boy", text: "Okay... this one. *shake shake*" },
          { who: null, text: "*rip* ... *opens the box*" },
          { who: "boy", text: "NO WAY. It's The Budding Fable! The sleepy one curled up in purple petals!" },
        ],
        gift: "I got her a gift: Skullpanda's The Budding Fable for {girl}!",
        got: [{ who: "boy", text: "She's going to freak out when she sees this. Best. Pull. Ever." }],
        after: [{ who: "keeper", text: "Lucky pull! Merry Christmas!" }],
      },
      {
        item: "vinyl",
        kind: "music", sign: "MUSIC STORE", keeper: "Record Clerk",
        lines: [
          { who: "keeper", text: "Hey, welcome in! Looking for anything in particular?" },
          { who: "boy", text: "Do you have Ziggy Stardust on vinyl?" },
          { who: "keeper", text: "The Rise and Fall of Ziggy Stardust? A classic. Right here. Anything else?" },
          { who: "boy", text: "And Dir En Grey's Agitated Screams of Maggots, if you have it." },
          { who: "keeper", text: "We've got the CD single! Bowie AND Dir En Grey? Man, you've got great taste." },
        ],
        gift: "Got Ziggy Stardust on vinyl and Agitated Screams of Maggots on CD!",
        got: [{ who: "boy", text: "Can't wait to blast these tonight." }],
        after: [{ who: "keeper", text: "Rock on! Merry Christmas!" }],
      },
      {
        item: "dogfood",
        kind: "pets", sign: "PET SHOP", keeper: "Pet Shop",
        lines: [
          { who: "keeper", text: "Merry Christmas! Here for {dog}'s order?" },
          { who: "boy", text: "Yep! The big bag. He's a growing boy." },
          { who: "keeper", text: "And a candy cane chew for him, on the house!" },
        ],
        gift: "A big bag of dog food for {dog}! (plus a free candy cane chew)",
        got: [{ who: "boy", text: "{dog} is going to lose his mind when he smells this." }],
        after: [{ who: "keeper", text: "Give {dog} a scratch behind the ears for us!" }],
      },
    ],

    allFound: [
      { who: "boy", text: "That's all of them! Now let's get home." },
    ],

    // Talking to her once everything is found
    // Talking to her once everything is found: he hands over her gifts, then she gives him his
    home: [
      { who: "girl", text: "You're home! Merry Christmas!" },
      { who: "dog", text: "WOOF WOOF! ({dog} is so happy you're both home)" },
      { who: "boy", text: "Merry Christmas, my love! I got you some things..." },
      { label: "FOR {girl}", text: "A dozen red roses!", item: "roses" },
      { who: "girl", text: "They're so pretty!! Thank you!" },
      { who: "boy", text: "Anything for my princess." },
      { label: "FOR {girl}", text: "A matcha latte, just the way you like it.", item: "drinks" },
      { who: "girl", text: "You know me so well." },
      { label: "FOR {girl}", text: "Petit Planet, for cozy game nights!", item: "game" },
      { who: "girl", text: "NO WAY! I've wanted this one forever!" },
      { label: "FOR {girl}", text: "A Skullpanda: The Budding Fable!", item: "skullpanda" },
      { who: "girl", text: "It's the one I wanted!! It's so cute!" },
      { label: "FOR {girl}", text: "And a tiny golden Lucky Bun from the gacha machine.", item: "luckybun" },
      { who: "girl", text: "Look at its little butt!! I love it." },
      { who: "girl", text: "Okay... my turn! I got you three presents." },
      { who: "girl", text: "Pick whichever one you want to open first!" },
    ],

    // Little extras when you press F next to things
    dog: [{ who: "dog", text: "Woof! ({dog} wants pets later. Go find presents!)" }],
    dogFollow: [
      { who: "boy", text: "Who's a good boy? You are!" },
      { who: "dog", text: "*happy tail wags* ({dog} leans on your legs for more pets)" },
    ],

    // SECRET: pet {dog} 5 times while he's following you...
    secretStart: [
      { who: "dog", text: "*sniff sniff* ... *sniff* ... WOOF!" },
      { who: null, text: "{dog} smells something! Follow him!" },
    ],
    secretFound: [
      { who: null, text: "*dig dig dig dig dig*" },
      { label: "SECRET!", text: "It's {dog}'s secret stash of dog treats! A HUGE pile of them!!", item: "treats" },
      { who: "boy", text: "{dog}... how long have you been hiding these out here?!" },
      { who: "dog", text: "*crunch crunch* ...WOOF!" },
      { who: "boy", text: "Okay, okay. It's Christmas. Your secret's safe with me, buddy." },
    ],

    // Partway home, Lenny hears him and runs out to meet him
    // Lenny shows up as soon as he walks out of the pet shop with the dog food
    dogMeet: [
      { who: "dog", text: "WOOF WOOF!" },
      { who: "boy", text: "{dog}?! I thought you were at home with {girl}. Can't believe you came here for food, you fatty." },
      { who: null, text: "{dog} is tagging along with you now!" },
    ],
    // the townsfolk, one line each (in map order, top to bottom)
    npcs: [
      { label: "Mia", text: "Merry Christmas! Careful, the sidewalks are super slippery today." },
      { label: "Ben", text: "I've been looking for my car keys in the snow for an hour..." },
      { label: "Rosa", text: "Have you seen the guy by the pond? He hasn't moved all day." },
      { label: "Grandpa Joe", text: "Back in my day, we walked to the shops uphill both ways. In the snow." },
      { label: "Lily", text: "Did you try the gacha machine by POP MART? I got the same one three times!" },
      { label: "Max", text: "Santa's running late this year. I've been waiting out here since noon." },
      { label: "Ava", text: "Tegridy Farms is closed for the holidays? Aw, man." },
    ],
    // each snowman has its own line (in map order, top to bottom)
    snowman: [
      { who: null, text: "A very fancy snowman. He's dressed for a Christmas party." },
      { who: null, text: "A snowman in a cozy beanie. Very fashionable." },
      { who: null, text: "A snowman in a Santa hat. Bold choice." },
      { who: null, text: "She's wearing earmuffs. Smart snowlady." },
      { who: "boy", text: "This snowman definitely skipped leg day." },
      { who: null, text: "A tiny snowman in a top hat. He's trying his best." },
      { who: null, text: "A snowman with a cute bow. Someone worked really hard on her." },
      { who: null, text: "He's guarding the garden. Very seriously." },
      { who: "boy", text: "Nice arms, buddy. What's your workout routine?" },
      { who: null, text: "A snowman right outside the gym. Probably waiting for a spot." },
      { who: null, text: "A snowman waving goodbye. Or hello. Hard to tell." },
    ],
    // the gacha machine outside
    gachaStart: [
      { who: null, text: "A little gacha machine! *drops in a coin*" },
      { who: null, text: "*crank crank crank* ... *clunk!*" },
    ],
    gachaPrize: "A tiny golden Lucky Bun! Look at that little butt!",
    gachaGot: [{ who: "boy", text: "Shiny, round, and all butt. She is going to LOVE this." }],
    gachaAgain: [{ who: "boy", text: "Out of coins. One perfect pull was enough anyway." }],

    frozen: [
      { label: "Jack", text: "..." },
      { who: "boy", text: "I wonder how long he's been out here for." },
    ],

    // Bowie's ghost, right outside the music store
    bowie: [
      { who: null, text: "*a cold, glittery breeze sweeps down the street*" },
      { label: "Bowie's Ghost", text: "Andy..." },
      { label: "Bowie's Ghost", text: "Wear the eye-patch, Andy. Wear the funky, funky eye-patch." },
      { label: "FOR ANDY", text: "Andy got a funky eye-patch!", item: "eyepatch" },
    ],
    bowieBye: [
      { who: null, text: "(Wear it or take it off any time with the EYE-PATCH button, or press E.)" },
    ],

    // trying another shop before the pet shop
    needPets: [
      { who: "boy", text: "Dog food first! {dog} would never forgive me. The pet shop's by the gym." },
    ],

    shopdog: [
      { who: "boy", text: "Hi doggy!" },
      { who: null, text: "(The florist's fluffy little dog wags its tail so hard its whole body wiggles.)" },
    ],

    tegridy: [
      { who: null, text: "There's a note pinned to the barn door..." },
      { label: "NOTE", text: "Howdy pardner, Tegridy Farms is closed for da holidays." },
      { who: "boy", text: "Aw man. Guess I'll come back after Christmas." },
    ],
    work: [{ who: "boy", text: "Nope. Not going back in there until after Christmas. Even my muscles need a holiday." }],
    // The front door before everything is found
    doorLocked: [{ who: "boy", text: "Not yet... I still need to pick up {left} more things before dinner!" }],
    // Walking in the front door once everything is found
    enterHome: [
      { who: null, text: "You open the door. It's warm and cozy, and it smells like dinner..." },
      { who: "boy", text: "I'm home!" },
    ],
  },

  // The ACTUAL presents, opened one by one at the end
  // The real presents, opened at the end. Each one pops out as a little voucher.
  //   size: small, medium or big box    value: the big text on the ticket
  //   icon: food, gamepad or kiss          fine: the small print
  realPresents: [
    {
      size: "medium",
      name: "LIEFERANDO GIFT CARD",
      value: "$50",
      icon: "food",
      note: "Dinner's on me! Order whatever you're craving. (The real card is coming soon, the website's being slow!)",
      fine: "valid for one very happy tummy",
    },
    {
      size: "small",
      name: "GAME VOUCHER",
      value: "$50",
      icon: "gamepad",
      note: "$50 for any game you want: Zenless, Yu-Gi-Oh!, anything. Your pick!",
      fine: "valid for any game, any time",
    },
    {
      size: "big",
      name: "UNLIMITED SMOOCHES",
      value: "FOREVER",
      icon: "kiss",
      note: "Redeemable anytime, anywhere, as many times as you want.",
      fine: "never expires ♥",
    },
  ],

  // The song on the title screen: a YouTube video id (the part after watch?v= in the link).
  // It starts when he taps "open" on the first screen, and pauses when he presses START,
  // where the chiptune music takes over. Leave it "" for no song.
  titleSongYouTube: "B4W_XYI4AN0",   // DMX - Rudolph The Red Nosed Reindeer
  titleSongVolume: 25,               // 0-100
  // Backup if YouTube won't play the video here: Spotify's player (he presses play on it).
  titleSongSpotify: "https://open.spotify.com/embed/track/2lhlItQCi2mgtJVl80RPWY?utm_source=generator&theme=0",

  endTitle: "Merry Christmas!",
  endText: "love you always ♥",
};
