// Pixel-art sprites. Each letter is one pixel; "." is transparent.
// Colors for each letter live in game.js (BASE_PAL) and config.js.
//
//  K outline   S skin     P cheeks   E eyes    W white
//  H boy hair  F boy beard  G boy sweater  R red (hat/scarf)  B jeans  b shoes
//  A girl hair Q girl sweater M pink (unused now: she wears a Santa hat, R)  T tights
//  D dog fur   d dog dark   h dog shine   g dog muzzle   N nose  C collar  Y gold bell  L antler  w belly
window.SPRITES = {
  boy: {
    rows: [
      ".....KKKKK......",
      "....KRRRRRKK.KK.",
      "...KRRRRRRRRKWWK",
      "...KRRRRRRRRRKWK",
      "..KWWWWWWWWWWKK.",
      "KHKWWWWWWWWWWKHK",
      "KHHIHHSSSHHIHHHK",
      ".KHJSSSSSSSSJHK.",
      "KHJSSEWSSEWSSJHK",
      "KHHSSEESSEESSHHK",
      ".KJSPSFFFFSPSJK.",
      "KHHJFSSKKSSFJHHK",
      "KHJHKFFFFFFKHJHK",
      "KHHJHKRRRRKHJHHK",
      ".KHKGGGRRGGGKHK.",
      ".KGGKGGRRGGKGGK.",
      ".KGGKGGGGGGKGGK.",
      ".KSSKGGGGGGKSSK.",
      "..KKKBBBBBBKKK..",
      "....KBBBBBBK....",
      "....KBBKKBBK....",
      "...KbbbKKbbbK...",
      "...KKKKKKKKKK...",
    ],
    blink: {
      8: "KHJSSSSSSSSSSJHK",
      9: "KHHSSKKSSKKSSHHK",
    },
  },

  // Boy seen from behind (walking up)
  boyBack: {
    rows: [
      "......KKKKK.....",
      ".KK.KKRRRRRK....",
      "KWWKRRRRRRRRK...",
      "KWKRRRRRRRRRK...",
      ".KKWWWWWWWWWWK..",
      "KHKWWWWWWWWWWKHK",
      "KHHHHHHHHHHHHHHK",
      ".KHHHIIIIIHHHHK.",
      "KHHHIIHHHHJHHHHK",
      "KHHJHHHHJHHHHHHK",
      ".KHHJHHHJHHHJHK.",
      "KHHJHHHJHHHJHHHK",
      "KHHHJHHHJHHHJHHK",
      "KHHJHHHJHHHJHHHK",
      "KHHHJHHHJHHHJHHK",
      ".KHKHJHKKHJHKHK.",
      ".KGGKGGGGGGKGGK.",
      ".KSSKGGGGGGKSSK.",
      "..KKKBBBBBBKKK..",
      "....KBBBBBBK....",
      "....KBBKKBBK....",
      "...KbbbKKbbbK...",
      "...KKKKKKKKKK...",
    ],
  },

  // Boy seen from the side, facing right (flipped in code for left)
  boySide: {
    rows: [
      "......KKKKK.....",
      ".KK.KKRRRRRK....",
      "KWWKRRRRRRRRK...",
      "KWKRRRRRRRRRK...",
      ".KKWWWWWWWWWWK..",
      ".KHWWWWWWWWWWK..",
      "KHHHHHHHHSSSSK..",
      ".KHJHHHHSSSSSK..",
      "KHHJHHHHSSSEWK..",
      "KHJHHJHHSSSEESK.",
      ".KHHJHHHSPSFFK..",
      "KHJHHJHHHSSKFK..",
      "KHHJHHJHHKFFFK..",
      ".KHJHHJHKRRRK...",
      "..KHJHKGGRRGK...",
      "....KGGGGRRGK...",
      "....KGKGGGGGK...",
      "....KGSKGGGGK...",
      "....KKKBBBBBK...",
      ".....KBBBBBK....",
      ".....KBBKBBK....",
      ".....KbbKbbbK...",
      ".....KKKKKKKK...",
    ],
  },

  // Walking leg frames (row overrides)
  boyWalk: {
    front: [
      {
        20: "...KbbbKKBBK....",
        21: "...KKKKKKbbbK...",
        22: "........KKKKK...",
      },
      {
        20: "....KBBKKbbbK...",
        21: "...KbbbKKKKKK...",
        22: "...KKKKK........",
      },
    ],
    side: [
      {
        20: "....KBBK.KBBK...",
        21: "...KbbK..KbbbK..",
        22: "...KKKK..KKKKK..",
      },
    ],
  },

  girl: {
    rows: [
      "......KKKK......",
      ".....KRRRRKK.KK.",
      "....KRRRRRRRKWWK",
      "...KRRRRRRRRRKWK",
      "..KRRRRRRRRRRKK.",
      "..KWWWWWWWWWWK..",
      ".KAAAAASSAAAAAK.",
      ".KAASSSSSSSSAAK.",
      ".KASSEWSSEWSSAK.",
      ".KASSEESSEESSAK.",
      ".KASPPSKKSPPSAK.",
      ".KAAKSSSSSSKAAK.",
      ".KAAAKQQQQKAAAK.",
      ".KAAKQQQQQQKAAK.",
      ".KAKQQQWWQQQKAK.",
      "..KQQKQQQQKQQK..",
      "..KQQKQQQQKQQK..",
      "..KSSKQQQQKSSK..",
      "...KKQQQQQQKK...",
      "...KQQQQQQQQK...",
      "....KKKKKKKK....",
      "....KTK..KTK....",
      "...KbbK..KbbK...",
      "...KKKK..KKKK...",
    ],
    blink: {
      8: ".KASSSSSSSSSSAK.",
      9: ".KASSKKSSKKSSAK.",
    },
  },

  // Australian Shepherd: fluffy black coat, white bib + paws, grey muzzle
  dog: {
    rows: [
      "...........L...L....",
      "..........LL..LL....",
      "...........L...L....",
      ".........KKKKKKKK...",
      "........KdDDDhhhDK..",
      ".......KddKDDhWEhDK.",
      ".......KddKDDhEEhgNN",
      ".K.....KddKDDDhhgggK",
      "KhK..K..KdKDDDDgKKK.",
      "KDKKKDKKKdCCCYCCK...",
      ".KDDDDDDhDDDWWWDK...",
      "..KDDhDDDDDWWWWDK...",
      "..KDDDDDDDDDWWWDK...",
      "...KDDDKKKKKDWDK....",
      "...KDDK....KDWK.....",
      "...KWWK....KWWK.....",
      "...KKKK....KKKK.....",
    ],
    blink: {
      5: ".......KddKDDhhhhDK.",
    },
    // tail wag: alternate frames
    wag: [
      {},
      {
        6: "..K....KddKDDhEEhgNN",
        7: ".KhK...KddKDDDhhgggK",
        8: ".KDK.K..KdKDDDDgKKK.",
        9: "..KKKDKKKdCCCYCCK...",
      },
    ],
  },

  snowman: {
    rows: [
      "...KKKKK...",
      "...KkkkK...",
      "..KKKKKKK..",
      "...KWWWK...",
      "..KWEWEWK..",
      "..KWWOWWK..",
      "...KRRRK...",
      "L.KWWRWWK.L",
      "LKWWWRWWWKL",
      ".KWWWKWWWK.",
      ".KWWWWWWWK.",
      ".KWWWKWWWK.",
      "..KWWWWWK..",
      "...KKKKK...",
    ],
  },
};

// ---- townsfolk (generated) ----
// Each townsperson: their own hat or hair, winter coat and colors.
window.SPRITES.townsfolk = [
 {
  "rows": [
   "................",
   ".......KK.......",
   "......KWWK......",
   "....KKKWWKKK....",
   "...KYYYYYYYYK...",
   "..KYYYYYYYYYYK..",
   "..KWWWWWWWWWWK..",
   ".KHHSSSSSSSSHHK.",
   ".KHSSEWSSEWSSHK.",
   ".KHSSEESSEESSHK.",
   ".KHSPSSSSSSPSHK.",
   ".KHHKSSKKSSKHHK.",
   ".KHHHKSSSSKHHHK.",
   ".KHHCKKKKKKCHHK.",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": ".KHSSSSSSSSSSHK.",
   "9": ".KHSSKKSSKKSSHK."
  },
  "pal": {
   "H": "#f2d16b",
   "S": "#f5d5b8",
   "C": "#e8eef8",
   "X": "#2fa8a0",
   "Y": "#2fa8a0",
   "B": "#4a4a5e",
   "b": "#7a4a2a"
  }
 },
 {
  "rows": [
   "................",
   "................",
   "................",
   "....KKKKKKKK....",
   "...KYYKKKKYYK...",
   "..KYHHHHHHHHYK..",
   ".KYYKHHHHHHKYYK.",
   ".KYYKSSSSSSKYYK.",
   "..KKSEWSSEWSKK..",
   "..KSSEESSEESSK..",
   "..KSPSSSSSSPSK..",
   "...KSSSKKSSSK...",
   "....KKSSSSKK....",
   "...KCCKKKKCCK...",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": "..KKSSSSSSSSKK..",
   "9": "..KSSKKSSKKSSK.."
  },
  "pal": {
   "H": "#5a3a22",
   "S": "#d9a066",
   "C": "#3f6fb5",
   "X": "#f7c948",
   "Y": "#d93b45",
   "B": "#2b2b3a",
   "b": "#2b1d2a"
  }
 },
 {
  "rows": [
   "................",
   "......KKKK......",
   ".....KHHHHK.....",
   "....KKHHHHKK....",
   "....KKKKKKKK....",
   "...KHHHHHHHHK...",
   "..KHHHHHHHHHHK..",
   ".KHHSSSSSSSSHHK.",
   ".KHSSEWSSEWSSHK.",
   ".KHSSEESSEESSHK.",
   ".KHSPSSSSSSPSHK.",
   ".KHHKSSKKSSKHHK.",
   ".KHHHKSSSSKHHHK.",
   ".KHHCKKKKKKCHHK.",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": ".KHSSSSSSSSSSHK.",
   "9": ".KHSSKKSSKKSSHK."
  },
  "pal": {
   "H": "#1e1a1a",
   "S": "#b97a4a",
   "C": "#c96a3a",
   "X": "#f7c948",
   "Y": "#f7c948",
   "B": "#3a2a40",
   "b": "#2b1d2a"
  }
 },
 {
  "rows": [
   "................",
   "................",
   "................",
   "....KKKKKKKK....",
   "...KYYYYYYYYK...",
   "..KYYYYYYYYYYKK.",
   "..KKKKKKKKKKKYYK",
   "..KHSSSSSSSSHK..",
   "..KSSEWSSEWSSK..",
   "..KSSEESSEESSK..",
   "..KSPSSSSSSPSK..",
   "...KSSSKKSSSK...",
   "....KKSSSSKK....",
   "...KCCKKKKCCK...",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": "..KSSSSSSSSSSK..",
   "9": "..KSSKKSSKKSSK.."
  },
  "pal": {
   "H": "#d0d0d0",
   "S": "#f2c9a0",
   "C": "#7a3a2a",
   "X": "#3f9d5d",
   "Y": "#7a5a3a",
   "B": "#4a3a2a",
   "b": "#2b1d2a"
  }
 },
 {
  "rows": [
   "................",
   "..K.K......K.K..",
   "..KYK......KYK..",
   "...KYK.KK.KYK...",
   "....KYKKKKYK....",
   "...KYYYYYYYYK...",
   "..KHHHHHHHHHHK..",
   ".KHHSSSSSSSSHHK.",
   ".KHSSEWSSEWSSHK.",
   ".KHSSEESSEESSHK.",
   ".KHSPSSSSSSPSHK.",
   ".KHHKSSKKSSKHHK.",
   ".KHHHKSSSSKHHHK.",
   ".KHHCKKKKKKCHHK.",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": ".KHSSSSSSSSSSHK.",
   "9": ".KHSSKKSSKKSSHK."
  },
  "pal": {
   "H": "#b0532a",
   "S": "#f5d5b8",
   "C": "#f08ab0",
   "X": "#ffffff",
   "Y": "#8a5a2a",
   "B": "#4a4a5e",
   "b": "#ffffff"
  }
 },
 {
  "rows": [
   "................",
   ".......KK.......",
   "......KYYK......",
   "....KKKYYKKK....",
   "...KYYYYYYYYK...",
   "..KWWWWWWWWWWK..",
   "..KYYYYYYYYYYK..",
   "..KHSSSSSSSSHK..",
   "..KSSEWSSEWSSK..",
   "..KSSEESSEESSK..",
   "..KSPSSSSSSPSK..",
   "...KSSSKKSSSK...",
   "....KKSSSSKK....",
   "...KCCKKKKCCK...",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": "..KSSSSSSSSSSK..",
   "9": "..KSSKKSSKKSSK.."
  },
  "pal": {
   "H": "#e0a93a",
   "S": "#8d5a3b",
   "C": "#2f8a7a",
   "X": "#f08a24",
   "Y": "#f08a24",
   "B": "#2b2b3a",
   "b": "#2b1d2a"
  }
 },
 {
  "rows": [
   "................",
   "................",
   "................",
   "....KKKKKKKK....",
   "...KCCCCCCCCK...",
   "..KCCCCCCCCCCK..",
   ".KCWWWWWWWWWWCK.",
   ".KCWSSSSSSSSWCK.",
   ".KCWSEWSSEWSWCK.",
   ".KCWSEESSEESWCK.",
   ".KCWSPSSSSPSWCK.",
   ".KCCWSSKKSSWCCK.",
   "..KCCWWWWWWCCK..",
   "...KCCKKKKCCK...",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": ".KCWSSSSSSSSWCK.",
   "9": ".KCWSKKSSKKSWCK."
  },
  "pal": {
   "H": "#4a2e1e",
   "S": "#d9a066",
   "C": "#d93b45",
   "X": "#ffffff",
   "Y": "#ffffff",
   "B": "#2b2b3a",
   "b": "#7a4a2a"
  }
 }
];

// ---- shopkeepers (generated) ----
window.SPRITES.keepers = {
 "games": {
  "rows": [
   "................",
   "................",
   "................",
   "................",
   "....KKKKKKKK....",
   "...KHHHHHHHHK...",
   "..KHHHHHHHHHHK..",
   ".KHHSSSSSSSSHHK.",
   ".KHSSEWSSEWSSHK.",
   ".KHSSEESSEESSHK.",
   ".KHSPSSSSSSPSHK.",
   ".KHHKSSKKSSKHHK.",
   ".KHHHKSSSSKHHHK.",
   ".KHHCKKKKKKCHHK.",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": ".KHSSSSSSSSSSHK.",
   "9": ".KHSSKKSSKKSSHK."
  },
  "pal": {
   "B": "#3a3a4a",
   "b": "#2b1d2a",
   "Y": "#6cc6ff",
   "H": "#d96a3a",
   "S": "#f5d5b8",
   "C": "#2f5fa8",
   "X": "#6cc6ff"
  }
 },
 "cafe": {
  "rows": [
   "................",
   "................",
   "................",
   "....KKKKKKKK....",
   "...KYYYYYYYYK...",
   "..KYYYYYYYYYYKK.",
   "..KKKKKKKKKKKYYK",
   "..KHSSSSSSSSHK..",
   "..KSSEWSSEWSSK..",
   "..KSSEESSEESSK..",
   "..KSPSSSSSSPSK..",
   "...KSSSKKSSSK...",
   "....KKSSSSKK....",
   "...KCCKKKKCCK...",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": "..KSSSSSSSSSSK..",
   "9": "..KSSKKSSKKSSK.."
  },
  "pal": {
   "B": "#3a3a4a",
   "b": "#2b1d2a",
   "Y": "#3f7a5a",
   "H": "#1e1a1a",
   "S": "#8d5a3b",
   "C": "#3f7a5a",
   "X": "#f4f0e6"
  }
 },
 "cards": {
  "rows": [
   "................",
   "................",
   "................",
   "................",
   "....KKKKKKKK....",
   "...KHHHHHHHHK...",
   "..KHHHHHHHHHHK..",
   "..KHSSSSSSSSHK..",
   "..KSSEWSSEWSSK..",
   "..KSSEESSEESSK..",
   "..KSPSSSSSSPSK..",
   "...KSSSKKSSSK...",
   "....KKSSSSKK....",
   "...KCCKKKKCCK...",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": "..KSSSSSSSSSSK..",
   "9": "..KSSKKSSKKSSK.."
  },
  "pal": {
   "B": "#3a3a4a",
   "b": "#2b1d2a",
   "Y": "#f7c948",
   "H": "#2b2b2b",
   "S": "#f2c9a0",
   "C": "#4a3a7a",
   "X": "#f7c948"
  }
 },
 "flowers": {
  "rows": [
   "................",
   "......KKKK......",
   ".....KHHHHK.....",
   "....KKHHHHKK....",
   "....KKKKKKKK....",
   "...KHHHHHHHHK...",
   "..KHHHHHHHHHHK..",
   ".KHHSSSSSSSSHHK.",
   ".KHSSEWSSEWSSHK.",
   ".KHSSEESSEESSHK.",
   ".KHSPSSSSSSPSHK.",
   ".KHHKSSKKSSKHHK.",
   ".KHHHKSSSSKHHHK.",
   ".KHHCKKKKKKCHHK.",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": ".KHSSSSSSSSSSHK.",
   "9": ".KHSSKKSSKKSSHK."
  },
  "pal": {
   "B": "#3a3a4a",
   "b": "#2b1d2a",
   "Y": "#ff9ad5",
   "H": "#a4462c",
   "S": "#f5d5b8",
   "C": "#5fa86a",
   "X": "#ff9ad5"
  }
 },
 "bakery": {
  "rows": [
   "................",
   ".......KK.......",
   "......KWWK......",
   "....KKKWWKKK....",
   "...KYYYYYYYYK...",
   "..KYYYYYYYYYYK..",
   "..KWWWWWWWWWWK..",
   "..KHSSSSSSSSHK..",
   "..KSSEWSSEWSSK..",
   "..KSSEESSEESSK..",
   "..KSPSSSSSSPSK..",
   "...KSSSKKSSSK...",
   "....KKSSSSKK....",
   "...KCCKKKKCCK...",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": "..KSSSSSSSSSSK..",
   "9": "..KSSKKSSKKSSK.."
  },
  "pal": {
   "B": "#3a3a4a",
   "b": "#2b1d2a",
   "Y": "#ffffff",
   "H": "#c9a36a",
   "S": "#d9a066",
   "C": "#f4f4f4",
   "X": "#d93b45"
  }
 },
 "movies": {
  "rows": [
   "................",
   "................",
   "................",
   "................",
   "....KKKKKKKK....",
   "...KHHHHHHHHK...",
   "..KHHHHHHHHHHK..",
   "..KHSSSSSSSSHK..",
   "..KSSEWSSEWSSK..",
   "..KSSEESSEESSK..",
   "..KSPSSSSSSPSK..",
   "...KSSSKKSSSK...",
   "....KKSSSSKK....",
   "...KCCKKKKCCK...",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": "..KSSSSSSSSSSK..",
   "9": "..KSSKKSSKKSSK.."
  },
  "pal": {
   "B": "#3a3a4a",
   "b": "#2b1d2a",
   "Y": "#f7c948",
   "H": "#e0a93a",
   "S": "#b97a4a",
   "C": "#3a2f5a",
   "X": "#f7c948"
  }
 },
 "grocery": {
  "rows": [
   "................",
   "................",
   "................",
   "....KKKKKKKK....",
   "...KYYYYYYYYK...",
   "..KYYYYYYYYYYKK.",
   "..KKKKKKKKKKKYYK",
   "..KHSSSSSSSSHK..",
   "..KSSEWSSEWSSK..",
   "..KSSEESSEESSK..",
   "..KSPSSSSSSPSK..",
   "...KSSSKKSSSK...",
   "....KKSSSSKK....",
   "...KCCKKKKCCK...",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": "..KSSSSSSSSSSK..",
   "9": "..KSSKKSSKKSSK.."
  },
  "pal": {
   "B": "#3a3a4a",
   "b": "#2b1d2a",
   "Y": "#d93b45",
   "H": "#7a4a2a",
   "S": "#f2c9a0",
   "C": "#3f9d5d",
   "X": "#d93b45"
  }
 },
 "blindbox": {
  "rows": [
   "................",
   "......KKKK......",
   ".....KHHHHK.....",
   "....KKHHHHKK....",
   "....KKKKKKKK....",
   "...KHHHHHHHHK...",
   "..KHHHHHHHHHHK..",
   ".KHHSSSSSSSSHHK.",
   ".KHSSEWSSEWSSHK.",
   ".KHSSEESSEESSHK.",
   ".KHSPSSSSSSPSHK.",
   ".KHHKSSKKSSKHHK.",
   ".KHHHKSSSSKHHHK.",
   ".KHHCKKKKKKCHHK.",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": ".KHSSSSSSSSSSHK.",
   "9": ".KHSSKKSSKKSSHK."
  },
  "pal": {
   "B": "#3a3a4a",
   "b": "#2b1d2a",
   "Y": "#f7c948",
   "H": "#2b2b2b",
   "S": "#f5d5b8",
   "C": "#9b6bd6",
   "X": "#f7c948"
  }
 },
 "pets": {
  "rows": [
   "................",
   "................",
   "................",
   "................",
   "....KKKKKKKK....",
   "...KHHHHHHHHK...",
   "..KHHHHHHHHHHK..",
   ".KHHSSSSSSSSHHK.",
   ".KHSSEWSSEWSSHK.",
   ".KHSSEESSEESSHK.",
   ".KHSPSSSSSSPSHK.",
   ".KHHKSSKKSSKHHK.",
   ".KHHHKSSSSKHHHK.",
   ".KHHCKKKKKKCHHK.",
   "..KCCXXXXXXCCK..",
   ".KCCCKXXXXKCCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KCCKCCXCCCKCCK.",
   ".KSSKCCCCCCKSSK.",
   "..KKKCCCCCCKKK..",
   "....KBBBBBBK....",
   "....KBBKKBBK....",
   "...KbbbKKbbbK...",
   "...KKKKKKKKKK..."
  ],
  "blink": {
   "8": ".KHSSSSSSSSSSHK.",
   "9": ".KHSSKKSSKKSSHK."
  },
  "pal": {
   "B": "#3a3a4a",
   "b": "#2b1d2a",
   "Y": "#f08a24",
   "H": "#e0a93a",
   "S": "#8d5a3b",
   "C": "#2f8a7a",
   "X": "#f08a24"
  }
 }
};
// the record store clerk: emo, side fringe over one eye
window.SPRITES.keepers.music = {"rows": ["................", "................", "................", ".....KKKKKK.....", "...KKHHHHHHKK...", "..KHHHHHHHHHHK..", ".KHHHHHHHYYHHHK.", ".KHHHHHHHSSSHHK.", ".KHHHHHHSEWSSHK.", ".KHHHHHSSEESSHK.", ".KHHHHSSSSSPSHK.", ".KHHKSSKKSSKHHK.", ".KHHHKSSSSKHHHK.", ".KHHCKKKKKKCHHK.", "..KCCXXXXXXCCK..", ".KCCCKXXXXKCCCK.", ".KCCKCCXCCCKCCK.", ".KCCKCCXCCCKCCK.", ".KSSKCCCCCCKSSK.", "..KKKCCCCCCKKK..", "....KBBBBBBK....", "....KBBKKBBK....", "...KbbbKKbbbK...", "...KKKKKKKKKK..."], "blink": {"8": ".KHHHHHHSSSSSHK.", "9": ".KHHHHHSSKKSSHK."}, "pal": {"H": "#1a1420", "Y": "#d93b45", "S": "#f3e0d6", "P": "#e8b8c0", "C": "#2b2b3a", "X": "#d93b45", "B": "#2b2b3a", "b": "#1a1420"}};
// ---- Bowie's ghost (generated) ----
window.SPRITES.bowie = {
 "rows": [
  "......KKoOOoKK......",
  ".....KOOOoOOOOKK....",
  "....KOOOOOOOOOOOK...",
  "...KOOOOOOOOOOOOOK..",
  "...KOOOOOOOOOOOOOK..",
  "...KOOOFFFFRROOOOK..",
  "...KOOFFFFRRFFFOOK..",
  "...KOOBFFRRFFFFOOK..",
  "...KOOBERRFFFEEOOK..",
  "...KOOBFRRFFFFFOOK..",
  "...KOOOBFRFFFFFOOK..",
  "...KOOOFFRFFFFOOOK..",
  "....KOOFFLLLFFOOK...",
  "..KKKOOKFFFFFKOOKK..",
  ".KSsSKKKFFFFKKKSsSK.",
  "..KSsSSS1232SSSsSK..",
  "..KSSSSS1232SSSSSK..",
  "..K212K212321K321K..",
  "..K212K212321K321K..",
  "..K212K212321K321K..",
  "..K212K212321K321K..",
  "..K212K212321K321K..",
  "..K212K222222K321K..",
  "..K212K212321K321K..",
  "..K212K212K21K321K..",
  "..KFFFK212K21KFFFK..",
  "...KKKK212K21KKKK...",
  "......K212K21K......",
  ".....KDdDDDdDDK.....",
  ".....KDDDDDDDDK.....",
  ".....KDDDDDDDDK.....",
  "......KKKKKKKK......"
 ],
 "pal": {
  "K": "#3b2f5a",
  "O": "#e0452a",
  "o": "#ff8a4a",
  "F": "#f6e8ec",
  "R": "#e8384a",
  "B": "#3f7ad9",
  "E": "#8a4a6a",
  "L": "#d97a8a",
  "S": "#d93b45",
  "s": "#ff8a90",
  "1": "#e0505a",
  "2": "#f6f0f6",
  "3": "#7a8ae0",
  "D": "#c42a38",
  "d": "#ff6a74"
 }
};
