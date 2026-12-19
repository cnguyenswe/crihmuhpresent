// The town map. Each character is one 16x16 tile.
//
//  .  snow           ,  path          ~  frozen pond
//  T  pine tree      m  snowman (each one is different!)    l  lamp post
//  f  fence
//  H  a shop         W  the gym (closed!)  O  HOME   (all are 4 wide x 3 tall blocks)
//     Each H becomes the next shop in config.js (story.shops), top to bottom.
//  X  big Christmas tree (3 wide x 2 tall block)
//  F  Tegridy Farms barn (4 wide x 3 tall, closed for the holidays!)   /  a snowy crop by the barn
//  P  little present D  where the dog waits   S  where the boy starts
//  Z  the gacha machine (one pull, one prize!)   Q  a guy frozen solid by the pond   Q  a guy frozen solid at the end of the hedge maze
//  `  a snowcat parked by the maze (2 wide)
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
  "TQ#.....#...#..........................................T",
  "T.###.#.###.#..T...........T..........m..............T.T",
  "T...#.#.....#``.............N...Y...................T..T",
  "T##.#.#####.#.U.....HHHH..................OOOO.........T",
  "T.....#.....#....m..HHHH..R........T....V.OOOO.V.......T",
  "T##########.#......CHHHHC..............U.COOOO..T.Y....T",
  "T.,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,..T",
  "T.,...l...BB...l.........l..,....l...BB...l...D...l.,..T",
  "T.,...........N.............,...........N...........,..T",
  "T.,T......T.......l.......T.,R...T..m...............,..T",
  "T.,.........................,..m............!!!!!!!!,..T",
  "T.,..HHHH...HHHH....HHHH....,...HHHH.......*!!!!!!!!,..T",
  "T.,..HHHH.U.HHHH....HHHH....,V..HHHH..Y...??!!!!!!!!,..T",
  "T.,.CHHHHC.CHHHHC..CHHHHC...,..CHHHHC.......))).)))),..T",
  "T.,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,..T",
  "T.,...l........l....BB...l..,....l........l..N.NNNl.,..T",
  "T.,.............~~~~~~......,..N....................,..T",
  "T.,............~~~~~~~~~....,....T.......m........T.,..T",
  "T.,.m.......T..~~~~~~~~~$...,.......................,..T",
  "T.,.....HHHH.N.~~~~~~~~~.XXX,.m....HHHH...R.HHHH....,..T",
  "T.,.....HHHH....~~~~~~...XXX,......HHHH.....HHHH..U.,..T",
  "T.,....CHHHHC...U...........,.....CHHHHZ...CHHHHC...,..T",
  "T.,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,..T",
  "T.,...l.....BB.l.........l..,....l....N...l.BB....l.,..T",
  "T.,..T...Y...........m.V....,......................T,..T",
  "T.,..............T..........,.................T.N...,..T",
  "T.,.....R...................,fffffffffffff..........,..T",
  "T.,.WWWW...HHHH....HHHH.....,f////f.FFFF.f......m...,..T",
  "T.,.WWWW...HHHH....HHHH...N.,f////f.FFFF.f...R......,..T",
  "T.,.WWWW..CHHHHC..CHHHHC....,ffffff.FFFF.f..........,..T",
  "T.,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,..T",
  "T....S................BB......................BB.......T",
  "T................T.......m...............T..........T..T",
  "T.T......T.......................T...........T.........T",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
];

// Inside the buildings. Walk onto the door mat (=) to go back outside.
//
//  w  wall           v  window (2x2)    h  fireplace (2x2)
//  |  side wall      _  bottom wall     =  door mat (way out)
//  .  floor          u  rug             c  couch (3 wide)   &  a shopper (story.shoppers)
//  +  Lenny's dog bed   ^  guitar   1 PC desk  2 desk chair  3 fridge  4 stove  5 kitchen counter
//  6  dumbbell rack  7 pull-up tower  8 cable machine  9 bookshelf  0 Lenny's food bowl  ; his water bowl  > TV (2 wide)
//  {  dinner table (3x2)   }  coffee table (2 wide)   :  dining chair   [  floor lamp   ]  weight bench
//  (  armchair   <  coat rack   -  Lenny's toy basket
//  k  shop counter   K  shopkeeper (stands behind the counter)
//  X  big Christmas tree (3x2)   x  little Christmas tree
//  G  the girl       S  where he walks in
//  Shop things: b bread shelf, o oven, d cake case, n flower bucket, p flower pot,
//               y coffee machine, t cafe table, a blind box shelf, g display case,
//               i produce crate, j grocery shelf, s fridge
window.INTERIORS = {
  // she's waiting by the Christmas tree
  home: [
    "wwvvwwwwvvhhhhvvwwwwvvww",
    "wwvvwwwwvvhhhhvvwwwwvvww",
    "|3455.pXXXhhhh.^999[.78|",
    "|......XXX...G.........|",
    "|.{{{..............]].6|",
    "|:{{{:.uuuu}}uuuu.....6|",
    "|p.....-++uuuuuuu......|",
    "|......u;0ccccuuu......|",
    "|......uuuuuuuuuu.([(.%|",
    "|1221.p....S..<.p....P%|",
    "___________==___________",
  ],
  grocery: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|jjj.K..sss|",
    "|p.kkkkk..p|",
    "|.......&..|",
    "|ii.jj..jj.|",
    "|i.&uuuu..i|",
    "|x....S...i|",
    "_____==_____",
  ],
  bakery: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|bbb.K.bbbo|",
    "|d.kkkkk..p|",
    "|.......&..|",
    "|dd.L...Ix.|",
    "|b&.uuuu..L|",
    "|p....S...b|",
    "_____==_____",
  ],
  flowers: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|nnn.K..nnn|",
    "|p.kkkkE..p|",
    "|.......&..|",
    "|nn&.uuu.nn|",
    "|pp.....xpp|",
    "|p....S...p|",
    "_____==_____",
  ],
  cafe: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|yyy.K..y.x|",
    "|p.kkkkk..p|",
    "|..&.......|",
    "|:t:uuuu:t:|",
    "|...uuuu.&.|",
    "|:t:..S.:t:|",
    "_____==_____",
  ],
  blindbox: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|aaa.K..aaa|",
    "|a.kkkkk..a|",
    "|.......&..|",
    "|a..gg..gg.|",
    "|a&.uuuu.x.|",
    "|p....S...p|",
    "_____==_____",
  ],
  cards: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|zzz.K..zzz|",
    "|e.kkkkk..e|",
    "|........@.|",
    "|e&.qq..qq.|",
    "|e..uuuu.p.|",
    "|p....S...p|",
    "_____==_____",
  ],
  games: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|JJJ.K..JJJ|",
    "|M.kkkkk..M|",
    "|..........|",
    "|M..M..M&.M|",
    "|N&.uuuu.xN|",
    "|p....S...p|",
    "_____==_____",
  ],
  pets: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|BBB.K..BBB|",
    "|A.kkkkk..U|",
    "|.......&..|",
    "|A&.uuuu..U|",
    "|A..uuuu.xU|",
    "|p....S...p|",
    "_____==_____",
  ],
  music: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|%%%.K..%%%|",
    "|P.kkkkk..%|",
    "|..........|",
    "|P.&%%..%%.|",
    "|...uuuu.&P|",
    "|p....S..x.|",
    "_____==_____",
  ],
  movies: [
    "wwvvwwwwvvww",
    "wwvvwwwwvvww",
    "|VVV.K..VVV|",
    "|Y.kkkkk..V|",
    "|..........|",
    "|Y&.VV..VVR|",
    "|...uuuu.&.|",
    "|p....S..x.|",
    "_____==_____",
  ],
};
