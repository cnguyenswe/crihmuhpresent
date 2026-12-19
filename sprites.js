// Pixel-art sprites. Each letter is one pixel; "." is transparent.
// Colors for each letter live in game.js (BASE_PAL) and config.js.
//
//  K outline   S skin     P cheeks   E eyes    W white
//  H boy hair  F boy beard  G boy sweater  R red (hat/scarf)  B jeans  b shoes
//  A girl hair Q girl sweater M pink hat  T tights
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
      ".......KK.......",
      "......KWWK......",
      "....KKKWWKKK....",
      "...KMMMKKMMMK...",
      "..KMMMMMMMMMMK..",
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
