// Every number and difficulty setting lives here. Change the game by changing this file.

export const SEATS = {
  front:  { name: 'Front crossbow',   short: 'Front',  colour: '#f2952e' },
  back:   { name: 'Back crossbow',    short: 'Back',   colour: '#4a9be0' },
  inside: { name: 'Inside the wagon', short: 'Inside', colour: '#b08cf0' },
};
export const PARTS = ['Back', 'Middle', 'Front'];

export const WAGON = {
  speed: 120,            // how fast the road goes by
  roadLength: 9000,      // distance until the road line on the strip fills up
  startHealth: 100,
  lowestHealth: 10,      // the test version never lets the wagon fall
};

export const BUMPS = {   // rocks in the road, so there is something to repair
  firstAfter: 6,         // seconds
  minGap: 8,
  maxGap: 13,
  damage: 24,
};

export const REPAIR = { heals: 25 };

export const BOW = {
  reload: 0.45,          // seconds between bolts
  boltSpeed: 430,
  gravity: 150,
  lowest: -0.55,         // how far down and up a crossbow can aim (radians)
  highest: 1.25,
};

export const NET = {
  updatesPerSecond: 15,  // how often the host sends the wagon to everyone
  quietAfter: 4,         // seconds of silence before a player shows as reconnecting
  giveUpAfter: 60,       // seconds before their seat is free again
  joinTimeout: 14,       // seconds before "no wagon with that code"
  // Used to find each other, and to carry the game when a direct link is not possible.
  relays: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'],
  stun: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'],
};
