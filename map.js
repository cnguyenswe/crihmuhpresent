// The town map. Each character is one 16x16 tile.
//
//  .  snow           ,  path          ~  frozen pond
//  T  pine tree      m  snowman (each one is different!)    l  lamp post
//  f  fence
//  H  a shop         W  the gym (closed!)  O  HOME   (all are 4 wide x 3 tall blocks)
//     Each H becomes the next shop in config.js (story.shops), top to bottom.
//  X  big Christmas tree (3 wide x 2 tall block)
//  F  Tegridy Farms barn (4 wide x 3 tall, closed for the holidays!)
//  P  little present D  where the dog waits   S  where the boy starts
//  Z  the gacha machine (one pull, one prize!)   Q  a guy frozen solid by the pond
//  B  bench (2 wide)   C  candy cane   R  light-up reindeer   Y  pile of gifts
//  N  a townsperson (their lines are story.npcs in config.js, top to bottom)
//  $  where Lenny's secret stash is buried   #  snowy hedge (the little maze)
//
// He starts at work (bottom-left) and walks home (top-right).
// The front door stays locked until every little present is found.
// Move the P's around to hide the little presents somewhere new.
// The number of P's should match the number of smallPresents in config.js.
// You can walk into every building: walk onto the door mat to leave.
window.GAME_MAP = [
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "T......................................................T",
  "T..T.......T..........T.......T.......T..............T.T",
  "T....m........T...................T.................T..T",
  "T.......HHHH.....HHHH...R.m...Y.HHHH......OOOO.........T",
  "T.......HHHH.....HHHH...........HHHH......OOOO.XXX.....T",
  "T......CHHHHC...CHHHHC.........CHHHHC....COOOO.XXXY....T",
  "T.,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,..T",
  "T.,...l...BB...l.........l..,....l...BB...l...D...l.,..T",
  "T.,...........N.............,.......................,..T",
  "T.,..T...............N.T....,...T.....R........m..T.,..T",
  "T.,...........T.............,...........T...........,..T",
  "T.,.....HHHH.....HHHH.......,..m...HHHH.....HHHH....,..T",
  "T.,.T...HHHH.....HHHH.......,......HHHH.....HHHH....,..T",
  "T.,....CHHHHC...CHHHHC......,.....CHHHHC...CHHHHC...,..T",
  "T.,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,..T",
  "T.,...l........l....BB...l..,....l........l...BB..l.,..T",
  "T.,.............~~~~~~....T.,..N....................,..T",
  "T.,...N........~~~~~~~~~....,....T......m.........T.,..T",
  "T.,.m.......T..~~~~~~~~~....,..............T........,..T",
  "T.,.....HHHH...~~~~~~~~~....,.m....HHHH.......HHHH..,..T",
  "T.,.....HHHH....~~~~~~......,......HHHH.......HHHH..,..T",
  "T.,....CHHHHC...............,.....CHHHHZ.....CHHHHC.,..T",
  "T.,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,..T",
  "T.,...l..#.###############..,....l........l.BB....l.,..T",
  "T.,..T...#...#.....#.....#..,............N.........T,..T",
  "T.,......###.#.###.#.###.#.T,.................T.N...,..T",
  "T.,.....R#...#.#Q.....#..#..,..T..ffffffff..........,..T",
  "T.,.WWWW.#.###.#####.#.###..,.....f.FFFF.f......m...,..T",
  "T.,.WWWW.#.....#.......#.#N.,.....f.FFFF.f...R......,..T",
  "T.,.WWWW.#################..,.....f.FFFF.f..........,..T",
  "T.,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,..T",
  "T....S................BB......................BB.......T",
  "T................T.......m...........$...T..........T..T",
  "T.T......T.......................T...........T.........T",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
];

// Inside the buildings. Walk onto the door mat (=) to go back outside.
//
//  w  wall           v  window (2x2)    h  fireplace (2x2)
//  |  side wall      _  bottom wall     =  door mat (way out)
//  .  floor          u  rug             c  couch (3 wide)
//  k  shop counter   K  shopkeeper (stands behind the counter)
//  X  big Christmas tree (3x2)   x  little Christmas tree
//  G  the girl       S  where he walks in
//  Shop things: b bread shelf, o oven, d cake case, n flower bucket, p flower pot,
//               y coffee machine, t cafe table, a blind box shelf, g display case,
//               i produce crate, j grocery shelf, s fridge
window.INTERIORS = {
  // she's waiting by the Christmas tree
  home: [
    "wwwwvvwhhwvvwwww",
    "wwwwvvwhhwvvwwww",
    "|XXX.......ccc.|",
    "|XXXG..........|",
    "|..............|",
    "|....uuuuuu....|",
    "|....uuuuuu....|",
    "|....uuuuuu....|",
    "|..............|",
    "|......S.......|",
    "_______==_______",
  ],
  grocery: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|jjj.K..sss|",
    "|..kkkkk...|",
    "|..........|",
    "|ii.jj..ii.|",
    "|.......x..|",
    "|.....S....|",
    "_____==_____",
  ],
  bakery: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|bbb.K.bbbo|",
    "|..kkkkk...|",
    "|..........|",
    "|dd.L...Ix.|",
    "|..........|",
    "|.....S....|",
    "_____==_____",
  ],
  flowers: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|nnn.K..nnn|",
    "|..kkkkE...|",
    "|p........p|",
    "|..........|",
    "|pp.....xpp|",
    "|.....S....|",
    "_____==_____",
  ],
  cafe: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|yyy.K....x|",
    "|..kkkkk...|",
    "|..........|",
    "|.t..t....t|",
    "|..........|",
    "|.....S....|",
    "_____==_____",
  ],
  blindbox: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|aaa.K..aaa|",
    "|..kkkkk...|",
    "|..........|",
    "|a..gg..gg.|",
    "|a.......x.|",
    "|.....S....|",
    "_____==_____",
  ],
  cards: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|zzz.K..zzz|",
    "|..kkkkk...|",
    "|..........|",
    "|e..qq..qq.|",
    "|e.......p.|",
    "|.....S....|",
    "_____==_____",
  ],
  games: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|JJJ.K..JJJ|",
    "|..kkkkk...|",
    "|..........|",
    "|M........M|",
    "|N.......x.|",
    "|.....S....|",
    "_____==_____",
  ],
  pets: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|BBB.K..BBB|",
    "|..kkkkk...|",
    "|..........|",
    "|A........U|",
    "|A.......x.|",
    "|.....S....|",
    "_____==_____",
  ],
  music: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|%%%.K..%%%|",
    "|..kkkkk...|",
    "|..........|",
    "|P........P|",
    "|.......x..|",
    "|.....S....|",
    "_____==_____",
  ],
  movies: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|VVV.K..VVV|",
    "|..kkkkk...|",
    "|..........|",
    "|Y........R|",
    "|.......x..|",
    "|.....S....|",
    "_____==_____",
  ],
};
