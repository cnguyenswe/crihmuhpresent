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
      { who: "boy", text: "Oh! Lenny's dog food first. The pet shop's up the street, past the music store." },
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
        item: "deck",
        kind: "cards", sign: "CARD SHOP", keeper: "Kenji",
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
        item: "dogfood",
        kind: "pets", sign: "PET SHOP", keeper: "Holly",
        lines: [
          { who: "keeper", text: "Merry Christmas! Here for {dog}'s order?" },
          { who: "boy", text: "Yep! The big bag. He's a growing boy." },
          { who: "keeper", text: "And a candy cane chew for him, on the house!" },
        ],
        gift: "A big bag of dog food for {dog}! (plus a free candy cane chew)",
        got: [{ who: "boy", text: "{dog} is going to lose his mind when he sees this." }],
        after: [{ who: "keeper", text: "Give {dog} a scratch behind the ears for us!" }],
      },
      {
        item: "roses",
        kind: "flowers", sign: "FLORIST", keeper: "Daisy",
        lines: [
          { who: "boy", text: "Hi. Can I get a dozen red roses, please?" },
          { who: "keeper", text: "Oh hi, {boy}! I didn't even recognize you in the Santa hat. Here they are." },
          { who: "boy", text: "Yep, it's me! What do I owe you?" },
          { who: "keeper", text: "That'll be eighteen dollars." },
          { who: "boy", text: "Here, keep the change. Hi doggy!" },
          { who: null, text: "(The florist's fluffy little dog wags its tail.)" },
          { who: "keeper", text: "You know, you're my favorite customer." },
          { who: "boy", text: "Thanks a lot. Bye!" },
          { who: "keeper", text: "Buh bye!" },
        ],
        gift: "A dozen red roses for {girl}!",
        got: [{ who: "boy", text: "Twelve perfect red roses. She's going to melt." }],
        after: [{ who: "keeper", text: "Buh bye! Tell her Merry Christmas!" }],
      },
      {
        item: "pizza",
        kind: "grocery", sign: "GROCERY", keeper: "Tony",
        lines: [
          { who: "keeper", text: "Found everything for tonight?" },
          { who: "boy", text: "Yep! We're making a Margherita pizza for Christmas dinner." },
          { who: "boy", text: "And I think I got everything we need. Tonight's going to be delicious!" },
        ],
        gift: "Margherita pizza ingredients: dough, tomatoes, fresh mozzarella, basil and olive oil!",
        got: [{ who: "boy", text: "Homemade pizza night with my love. Can't wait to make it together!" }],
        after: [{ who: "keeper", text: "Happy holidays! Enjoy the Margherita!" }],
      },
      {
        item: "bread",
        kind: "bakery", sign: "BAKERY", keeper: "Hans",
        lines: [
          { who: "keeper", text: "Merry Christmas! Here to pick up your order?" },
          { who: "boy", text: "Yep! Fresh bread for Christmas breakfast tomorrow. The German kind!" },
          { who: "keeper", text: "All packed up and still warm from the oven. Frohe Weihnachten!" },
        ],
        gift: "Fresh German bread for Christmas breakfast: Schwarzbrot, Brötchen and a pretzel!",
        got: [{ who: "boy", text: "Still warm! Now I just have to NOT eat the pretzel on the way home." }],
        after: [{ who: "keeper", text: "Enjoy your Christmas breakfast!" }],
      },
      {
        item: "vinyl",
        kind: "music", sign: "MUSIC STORE", keeper: "Riley",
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
        item: "skullpanda",
        kind: "blindbox", sign: "POP MART", keeper: "Mei",
        lines: [
          { who: "keeper", text: "Welcome! Want to try your luck with a blind box?" },
          { who: "boy", text: "Okay... this one. *shake shake*" },
          { who: null, text: "*rip* ... *opens the box*" },
          { who: "boy", text: "NO WAY. It's the Kuromi Skullpanda! The one in the little Kuromi hoodie!" },
        ],
        gift: "I got her a gift: the Kuromi Skullpanda for {girl}!",
        got: [{ who: "boy", text: "She's going to freak out when she sees this. Best. Pull. Ever." }],
        after: [{ who: "keeper", text: "Lucky pull! Merry Christmas!" }],
      },
      {
        item: "movie",
        kind: "movies", sign: "MOVIES", keeper: "Dave",
        lines: [
          { who: "keeper", text: "Let me guess... picking up a Christmas movie?" },
          { who: "boy", text: "How the Grinch Stole Christmas. The Jim Carrey one. It's tradition." },
          { who: "keeper", text: "Classic. His heart grows three sizes every single year." },
        ],
        gift: "How the Grinch Stole Christmas, for movie night with {girl}!",
        got: [{ who: "boy", text: "Blankets, popcorn, this movie and my love. Perfect Christmas night." }],
        after: [{ who: "keeper", text: "Enjoy movie night! Merry Christmas!" }],
      },
      {
        item: "game",
        kind: "games", sign: "GAMES", keeper: "Jess",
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
        kind: "cafe", sign: "CAFE", keeper: "Marcus",
        lines: [
          { who: "keeper", text: "One black coffee, and one matcha latte with oat milk at 50% sweet, right?" },
          { who: "boy", text: "You know us so well." },
        ],
        gift: "A black coffee for me, and a matcha for {girl}!",
        got: [{ who: "boy", text: "Her matcha, just the way she likes it. This is going to make her smile." }],
        after: [{ who: "keeper", text: "Careful, they're hot! Merry Christmas!" }],
      },
    ],

    allFound: [
      { who: "boy", text: "That's all of them! Now let's get home." },
    ],

    // talking to her before everything's put away
    notYet: [
      { who: "girl", text: "It's not time for the gift exchange yet! We still need to prep some things." },
    ],
    // Talking to her once everything is found: he hands over her gifts, then she gives him his
    home: [
      { who: "girl", text: "You're home! Merry Christmas!" },
      { who: "boy", text: "Merry Christmas, my love! I got you some things..." },
      { label: "FOR {girl}", text: "A dozen red roses!", item: "roses" },
      { who: "girl", text: "They're so pretty!! Thank you!" },
      { who: "boy", text: "Anything for my princess." },
      { label: "FOR {girl}", text: "A matcha latte, just the way you like it.", item: "drinks" },
      { who: "girl", text: "You know me so well." },
      { label: "FOR {girl}", text: "Petit Planet, for cozy game nights!", item: "game" },
      { who: "girl", text: "NO WAY! I've wanted this one forever!" },
      { label: "FOR {girl}", text: "A Kuromi Skullpanda!", item: "skullpanda" },
      { who: "girl", text: "It's the one I wanted!! It's so cute!" },
      { label: "FOR {girl}", text: "And a tiny Golden Bangbun from the gacha machine.", item: "luckybun" },
      { who: "girl", text: "Look at its little butt!! I love it." },
      { who: "girl", text: "Okay... my turn! I got you four presents." },
      { who: "girl", text: "Pick whichever one you want to open first!" },
    ],

    // Little extras when you press F next to things
    dog: [{ who: "dog", text: "Woof! ({dog} wants pets later. Go find presents!)" }],
    // petting him while he follows you: a new reaction each time, then these keep taking turns
    dogPets: [
      [{ who: "boy", text: "Who's a good boy? You are!" }, { who: "dog", text: "*happy tail wags*" }],
      [{ who: "boy", text: "Aww, you want more pets?" }, { who: null, text: "({dog} flops over for belly rubs.)" }],
      [{ who: "boy", text: "Okay, okay. Belly rubs it is." }, { who: "dog", text: "*his little back leg kicks and kicks*" }],
      [{ who: "boy", text: "You're SO spoiled, you know that?" }, { who: "dog", text: "Woof! ({dog} leans his whole body against your legs.)" }],
      [{ who: "boy", text: "Best boy in the whole town." }, { who: "dog", text: "*happy snort*" }],
      [{ who: "boy", text: "Your ears are so soft. How are they this soft?" }],
      [{ who: "boy", text: "One more pet. Okay, two more." }, { who: "dog", text: "*wiggle wiggle*" }],
      [{ who: "dog", text: "*boops your hand with his nose*" }, { who: "boy", text: "Yes, yes, I know. More pets." }],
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
    // null = just strolling, no chat. look picks a hand-drawn character (grandpa, grandma, snowkid, mailman, caroler, nick)
    npcs: [
      { label: "Dale", look: "jogger", text: "Shorts in December? My legs are built different. ...They can't feel anything, but they're built different." },
      { label: "Lily", text: "My cat knocked our tree over twice already. It's a Christmas tradition now." },
      { label: "Grandpa Joe", look: "grandpa", text: "Back in my day, we walked to the shops uphill both ways. In the snow." },
      { label: "Concert Guy", look: "bruised", text: "See the guy in his underwear? I asked him to stop singing louder than the band. Then his shirt came off." },
      { look: "copL" },   // (no text = no chat) the officers walking Randy away from the concert
      { label: "Randy", look: "randy", text: "I'm sorry... I thought this was America!" },
      { look: "copR" },
      { label: "Gary", look: "tangle", text: "Every year I put these lights away neatly. Every year they come out like THIS." },
      { label: "Nina", look: "skater", text: "I did one spin on the frozen lake and now I'm basically a professional. Please don't check." },
      { label: "Ava", look: "npc11", text: "Hot cocoa, fuzzy socks and Christmas movies. That's my whole plan tonight!" },
      { label: "Pete", look: "mailman", text: "Two thousand Christmas cards today. My feet have officially retired." },
      { label: "Max", look: "npc12", text: "Santa's running late this year. I've been waiting out here since noon." },
    ],
    // shoppers inside the stores (the & on the shop maps), in map order; null = just browsing, no chat
    // things to look at inside the house (F). The ones he puts stuff into are written for after it's put away.
    homeLook: {
      // the guitar and the home gym
      "^": [{ who: "boy", text: "My guitar. It still needs new strings. Next year. Probably." }],
      "7": [{ who: "boy", text: "The pull-up bar. Also a coat rack on lazy days." }],
      "8": [{ who: "boy", text: "The cable machine. Leg day is tomorrow. It's always tomorrow." }],
      "6": [{ who: "boy", text: "The dumbbell rack. Every weight put back in its spot. Mostly." }],
      "]": [{ who: "boy", text: "The weight bench. New personal record: one more rep than last time." }],
      // the two desks: his first, then hers (picked by where they sit)
      "1": [{ who: "boy", text: "My PC. My game backlog is longer than this whole street." },
            { who: "boy", text: "{girl}'s PC. Back to back with mine. I'm not allowed to touch her RGB settings." }],
      "3": [{ who: "boy", text: "The fridge. Mostly leftovers and hot sauce." }],
      "X": [{ who: "boy", text: "Our Christmas tree. We decorated it together. Every ornament has a story." }],
      "h": [{ who: "boy", text: "The fire's crackling and the TV's right above it. Best spot in the house." }],
      "c": [{ who: "boy", text: "The couch, aimed right at the TV. Movie night HQ... when {dog} isn't hogging it." }],
      "-": [{ who: "boy", text: "{dog}'s toy basket. Half of these squeak. All of them are destroyed." }],
      "<": [{ who: "boy", text: "The coat rack. My scarf is still a little snowy." }],
    },
    // putting things away at home (any order)
    putaway: {
      bowl: [{ who: "boy", text: "Dog food, right by {dog}'s bowl. He can have some when he wakes up." }],
      poster: [{ who: "boy", text: "FREEDOM!!! ...Okay, it's up. {girl} is going to love this. Probably." }],
      kitchen: [
        { who: "boy", text: "Pizza time! Roll out the dough, sauce, cheese, basil... a little olive oil." },
        { who: "boy", text: "And into the oven it goes. It smells amazing already." },
      ],
      tv: [{ who: "boy", text: "Movie night DVD goes in the TV... and there's the Grinch!" }],
      pc: [{ who: "boy", text: "The Orcust deck goes right by my PC. Ready for the next duel." }],
      table: [{ who: "boy", text: "Fresh bread on the table, for breakfast tomorrow." }],
      music: [{ who: "boy", text: "Ziggy goes on the record player, Dir En Grey on the shelf. Perfect." }],
      done: [{ who: "boy", text: "All put away! Now, time for my love." }],
    },
    dogSleep: [{ who: "boy", text: "He's out like a light. Sweet dreams, buddy." }],
    // praying before the Braveheart poster once it's up at home
    pray: [{ who: "boy", text: "Hail Mel Gibson. Amen." }],
    // the concert at the top of town
    concert: {
      stage: [
        { label: "Oli", text: "MERRY CHRISTMAS! Make some noise for the people in the back!" },
        { who: "boy", text: "Bring Me The Horizon. Live. In our town. On Christmas Eve?!" },
      ],
      // the first time you talk to Oli: he throws his shirt into the crowd, and there's something inside it
      toss: [{ label: "Oli", text: "This one's for the front row!" }],
      poster: "Oli's shirt! ...Wait, there's something rolled up inside. A Braveheart poster of Mel Gibson?!",
      posterGot: [{ who: "boy", text: "This is going straight on our wall." }],
      practice: [
        { label: "Terence", text: "Were you rushing or were you dragging?" },
        { label: "Andrew", text: "I... I don't know." },
        { label: "Terence", text: "ARGGGHHHH!!!" },
      ],
    },
    // fans cheering in front of the stage (null = just cheering)
    fans: [
      null,
      { label: "Fan", text: "I drove six hours for this. SIX. Worth it." },
      null,
      null,
      { label: "Fan", text: "My voice is gone and it's only the second song!" },
      null,
      { label: "Fan", text: "Oli just looked at me. OLI JUST LOOKED AT ME." },
    ],
    // the regular at the card shop table
    nerd: [
      { label: "Gary", text: "Shh! I'm one turn away from winning. I've been at this table since Tuesday." },
      { who: "boy", text: "...That explains the smell." },
    ],
    shoppers: {
      grocery: [{ label: "Nick", look: "nick", text: "Just grabbing some milk and cookies. For a... friend. Big night tonight. Don't worry about it." }, { label: "Nora", text: "Do you know where they keep the cranberry sauce? I've checked every aisle twice." }],
      bakery: [{ label: "Grandma Rose", look: "grandma", text: "I've knitted forty-two scarves this winter. Nobody in this town is allowed to be cold." }, { label: "Otto", text: "I came in for one pretzel. I'm leaving with six. Every single year." }],
      flowers: [null, { label: "June", text: "Poinsettias for my mom. She says she doesn't want any, but she does." }],
      cafe: [
        { label: "Theo", text: "Peppermint mocha number three. Don't judge me." },
        { label: "Cleo", text: "I'm 'working' on my laptop. I've been watching Christmas videos for two hours." },
      ],
      blindbox: [{ label: "Mia", look: "snowkid", text: "I'm not gonna throw this snowball at you. I'm just... holding it. Menacingly." }, { label: "Kai", text: "Seven boxes and still no secret one. Okay. Just ONE more..." }],
      cards: [{ label: "Iris", text: "I've been holding this card for twenty minutes. Trade it or keep it... I can't decide." }, null],
      games: [null, { label: "Leo", text: "Shh, I'm on the last boss! Don't look at the screen!" }],
      pets: [null, { label: "Ruby", text: "That goldfish has been staring at me this whole time. I think we're friends now." }],
      music: [{ label: "Ash", text: "Do they have anything on cassette? Asking for a friend. The friend is me." }, { label: "Carol", look: "caroler", text: "Fa la la la la... sorry, that song's been stuck in my head since November." }],
      movies: [{ label: "Sam", text: "Is it weird to cry at Christmas movies? Asking for me." }, null],
    },
    // each snowman has its own line (in map order, top to bottom); only every other one can be looked at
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
    gachaPrize: "A tiny Golden Bangbun! It's so round! Look at that little butt!",
    gachaGot: [{ who: "boy", text: "Shiny, round, and all butt. She is going to LOVE this." }],
    gachaAgain: [{ who: "boy", text: "Out of coins. One perfect pull was enough anyway." }],

    frozen: [
      { label: "Jack", text: "..." },
      { who: "boy", text: "I wonder how long he's been out here for." },
      { who: "boy", text: "I hope he's not dead." },
    ],

    // looking at things in the shops (press F): one line each, by the map letter (see map.js)
    look: {
      "/": [{ "who": "boy", "text": "Rows of very... leafy plants, all tucked in under the snow. Pretty sure that's not oregano." }],
      "`": [{ "who": "boy", "text": "A snowcat! Perfect for a quiet winter getaway. Like a research station in Antarctica. What could go wrong?" }],
      "+": [{ "who": "boy", "text": "Lenny's bed and his favorite blanket. He never sleeps in it. He sleeps on ours." }],
      "1": [{ "who": "boy", "text": "My PC. My game backlog is longer than this whole street." }],
      "b": [
        {
          "who": "boy",
          "text": "Pretzels, Schwarzbrot, Brötchen... it all smells amazing."
        },
        {
          "who": "boy",
          "text": "I could eat this whole shelf. Don't tempt me."
        }
      ],
      "L": [
        {
          "who": "boy",
          "text": "Fresh pretzels with the big salt crystals. The best kind."
        }
      ],
      "I": [
        {
          "who": "boy",
          "text": "These Brötchen are still warm! I didn't see anything..."
        }
      ],
      "o": [
        {
          "who": "boy",
          "text": "It's so toasty by the oven. I could nap right here."
        }
      ],
      "d": [
        {
          "who": "boy",
          "text": "These cakes are almost too pretty to eat. Almost."
        }
      ],
      "n": [
        {
          "who": "boy",
          "text": "So many flowers. Red roses are still the best though."
        },
        {
          "who": "boy",
          "text": "It smells like spring in here."
        }
      ],
      "p": [
        {
          "who": "boy",
          "text": "A little potted plant. Cute."
        },
        {
          "who": "boy",
          "text": "This one has tiny pink flowers. She'd like it."
        }
      ],
      "y": [
        {
          "who": "boy",
          "text": "*hissss* The espresso machine is working hard tonight."
        }
      ],
      "t": [
        {
          "who": "boy",
          "text": "Two mugs of cocoa. Someone's on a cozy date."
        },
        {
          "who": "boy",
          "text": "Who left their unfinished drink here? Gross."
        }
      ],
      "a": [
        {
          "who": "boy",
          "text": "So many blind boxes... my wallet is scared."
        },
        {
          "who": "boy",
          "text": "They're all so cute. That's how they get you."
        }
      ],
      "g": [
        {
          "who": "boy",
          "text": "A limited edition figure in a glass case. Look, don't touch. ...Okay, maybe I'll just look a little longer."
        }
      ],
      "i": [
        {
          "who": "boy",
          "text": "Fresh tomatoes. Perfect for pizza night."
        },
        {
          "who": "boy",
          "text": "Basil! It smells like Italy over here."
        }
      ],
      "j": [
        {
          "who": "boy",
          "text": "Pasta, sauce, cereal... the usual."
        },
        {
          "who": "boy",
          "text": "Snacks for later. Maybe just one bag..."
        }
      ],
      "s": [
        {
          "who": "boy",
          "text": "Ice cold drinks. Brr. As if it isn't cold enough outside."
        }
      ],
      "z": [
        {
          "who": "boy",
          "text": "Booster packs... one more won't hurt. Right?"
        },
        {
          "who": "boy",
          "text": "I can practically smell the holo rares."
        }
      ],
      "e": [
        {
          "who": "boy",
          "text": "Some of these cards cost more than rent. Wow."
        }
      ],
      "q": [
        {
          "who": "boy",
          "text": "Someone's in the middle of a duel. I won't touch anything."
        }
      ],
      "J": [
        {
          "who": "boy",
          "text": "So many games, so little time."
        },
        {
          "who": "boy",
          "text": "I've played half of these. The other half are on my wishlist."
        }
      ],
      "M": [
        {
          "who": "boy",
          "text": "*bleep bloop* Somebody's high score is still up. Respect."
        }
      ],
      "N": [
        {
          "who": "boy",
          "text": "The demo's on loop. I'm not going to stand here and watch it. I'm not."
        }
      ],
      "B": [
        {
          "who": "boy",
          "text": "Beef, chicken, salmon... {dog} would want every single flavor."
        },
        {
          "who": "boy",
          "text": "So many bags. {dog} would sit here and stare at these all day."
        }
      ],
      "A": [
        {
          "who": "boy",
          "text": "Little orange fish! Hi, little guys."
        },
        {
          "who": "boy",
          "text": "Blub blub. They look so peaceful."
        }
      ],
      "U": [
        {
          "who": "boy",
          "text": "Squeaky toys. {dog} loves his toys... but for some reason he likes my socks better."
        }
      ],
      "%": [
        {
          "who": "boy",
          "text": "So many records. I could spend hours in here."
        },
        {
          "who": "boy",
          "text": "Ooh, this one has gatefold art."
        }
      ],
      "P": [
        {
          "who": "boy",
          "text": "*crackle* There's a record spinning. This shop has such a good vibe."
        }
      ],
      "V": [
        {
          "who": "boy",
          "text": "Christmas movies, horror movies... and Christmas horror movies."
        },
        {
          "who": "boy",
          "text": "Home Alone! A classic."
        }
      ],
      "Y": [
        {
          "who": "boy",
          "text": "Fresh popcorn. The whole shop smells buttery."
        }
      ],
      "R": [
        {
          "who": "boy",
          "text": "A little clapperboard! *clap* Action!"
        }
      ]
    },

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
      { who: "boy", text: "Dog food first! {dog} would never forgive me. The pet shop's up the street, past the music store." },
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
      { who: null, text: "You open the door. It's warm and cozy, and the fire is crackling..." },
      { who: "boy", text: "I'm home!" },
      { who: null, text: "{dog} trots straight to his bed and flops down." },
      { who: "boy", text: "Okay. Let me put everything away first." },
    ],
  },

  // The ACTUAL presents, opened one by one at the end
  // The real presents, opened at the end. Each one pops out as a little voucher.
  //   size: small, medium, big, square (big and fat), long (a flat rectangle) or tall box    value: the big text on the ticket
  //   icon: food, gamepad, kiss or wish          fine: the small print
  realPresents: [
    {
      size: "long",
      name: "LIEFERANDO GIFT CARD",
      value: "$100",
      icon: "food",
      note: "Dinner's on me! Order whatever you're craving. (The real card is coming soon, the website's being slow!)",
      fine: "valid for one very happy tummy",
    },
    {
      size: "tall",
      name: "UNLIMITED SMOOCHES",
      value: "FOREVER",
      icon: "kiss",
      note: "Redeemable anytime, anywhere, as many times as you want.",
      fine: "never expires ♥",
    },
    {
      size: "square",
      name: "GAME VOUCHER",
      value: "$50",
      icon: "gamepad",
      note: "$50 for any game you want: Zenless, Yu-Gi-Oh!, anything. Your pick!",
      fine: "valid for any game, any time",
    },
    {
      size: "medium",
      name: "ANYTHING YOU WANT",
      value: "$50",
      icon: "wish",
      note: "Treat yourself to whatever your heart wants. Clothes, gear, snacks, anything!",
      fine: "no rules, no limits (well, $50)",
    },
  ],

  // The song on the title screen: a YouTube video id (the part after watch?v= in the link).
  // It starts when he taps "open" on the first screen, and pauses when he presses START,
  // where the chiptune music takes over. Leave it "" for no song.
  titleSongYouTube: "B4W_XYI4AN0",   // DMX - Rudolph The Red Nosed Reindeer
  titleSongVolume: 5,                // 0-100 (starts on the slider's first tick; it can be turned up under the TV)
  // Backup if YouTube won't play the video here: Spotify's player (he presses play on it).
  titleSongSpotify: "https://open.spotify.com/embed/track/2lhlItQCi2mgtJVl80RPWY?utm_source=generator&theme=0",

  endTitle: "Merry Christmas!",
  endText: "I love you ♥",
};
