// Every number and difficulty setting lives here. Change the game by changing this file.

export const VERSION = 2;   // go up by one whenever the game changes, here and in index.html

export const SEATS = {
  front:  { name: 'Front crossbow',   short: 'Front',  colour: '#f2952e' },
  back:   { name: 'Back crossbow',    short: 'Back',   colour: '#4a9be0' },
  inside: { name: 'Inside the wagon', short: 'Inside', colour: '#b08cf0' },
};
export const PARTS = ['Back', 'Middle', 'Front'];
export const LOOT = ['silver', 'herbs', 'moonstones'];

export const WAGON = {
  speed: 120,             // how fast the road goes by
  health: 100,            // each of the three parts; if any part reaches 0, the run is over
  autoRepair: 0.35,       // health per second, on its own: only slows the damage
};

export const NIGHTS = {
  count: 7,               // reach the end of the last one to win
  seconds: 120,           // length of each night
  rest: 6,                // quiet seconds at the start of each night
};

export const WOLVES = {
  every: 5.2,             // seconds between wolves on night 1
  fasterEachNight: 0.82,  // night 2 is 0.82 of that, night 3 is 0.82 again...
  lastPush: 0.7,          // and quicker still in the last third of a night
  pairChance: 0.12,       // for each night after the second, chance that two come together
  direChance: 0.07,       // for each night after the first, chance of a dire wolf
  wolf: { health: 3, speed: 72, bite: 5,  biteEvery: 1.3, drops: 0.65 },
  dire: { health: 9, speed: 48, bite: 10, biteEvery: 1.8, drops: 1, shakesMiddle: 5 },
  startsAt: 440,          // how far away they appear
  bitesAt: 140,           // how close they get
};

export const ROCKS = { firstAfter: 16, minGap: 15, maxGap: 25, damage: 12, middleChance: 0.6 };

export const REPAIR = {
  heals: 3,               // each tap
  tapsPerSecond: 6,       // faster tapping than this does nothing extra
  rescueBelow: 20,        // when a part is nearly gone...
  rescueTimes: 1.5,       // ...each tap mends this much more
};

export const BOW = {
  reload: 0.55,           // seconds between bolts
  boltSpeed: 460,
  gravity: 150,
  lowest: -1.35, highest: 1.25,   // how far down and up a crossbow can aim (radians)
  basic: 1,               // damage; basic bolts never run out
  sharp: 3,               // damage of a sharp bolt from the forge
};

export const DROPS = { silver: 0.5, herbs: 0.4, stays: 7 };   // the rest are moonstones; seconds before loot fades

export const MAKE = {
  bolts:  { needs: 0, costs: 3, gives: 8 },    // silver -> sharp bolts for EACH crossbow
  potion: { needs: 1, costs: 3, mends: 18 },   // herbs -> mends all three parts at once
};

export const STORY = { secondsEach: 8 };

export const NET = {
  updatesPerSecond: 15,   // how often the host sends the wagon to everyone
  quietAfter: 4,          // seconds of silence before a player shows as reconnecting
  giveUpAfter: 60,        // seconds before their seat is free again
  joinTimeout: 14,        // seconds before "no wagon with that code"
  // Used to find each other, and to carry the game when a direct link is not possible.
  relays: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'],
  stun: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'],
};
