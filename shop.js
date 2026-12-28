// The camp's shop. Three things are for sale each night, one of each kind: something right now, something for the next night, and something for the rest of the run.
// The crew votes on one, and it is paid for out of the shared silver. The longer it lasts and the more it helps, the more it costs.
// The prices come from letting bot crews play hundreds of runs with each of these and seeing how much further they got.
export const LASTS = { now: 'Right away', night: 'Next night', run: 'Rest of the run' };
export const SHOP = {
  repair:  { lasts: 'now', cost: 2, name: 'Full repair', fizzles: 3, about: 'Every part back to full, and the next 3 fires fizzle out', done: 'Good as new, and fireproof!' },
  crate:   { lasts: 'now', cost: 3, name: 'Crate of bolts', bolts: 8, about: '8 of every kind of bolt you can make, for each shooter', done: 'Fresh bolts for both shooters!' },
  trader:  { lasts: 'now', cost: 2, name: 'Herb trader', herbs: 4, moons: 2, about: '4 herbs and 2 moonstones', done: 'Fresh herbs and moonstones!' },
  storm:   { lasts: 'now', cost: 4, name: 'Bottled storm', about: 'A Storm spell, charged and ready to cast', done: 'A Storm is ready to cast!' },
  supper:  { lasts: 'night', cost: 3, name: 'Hearty supper', takes: .5, about: 'Shooters take half as much harm', done: 'The shooters are well fed!' },
  nets:    { lasts: 'night', cost: 2, name: 'Bat nets', takes: .5, about: 'Bats bite half as hard, and cannot steal or start fires', done: 'The bat nets are up!' },
  stone:   { lasts: 'night', cost: 6, name: 'Grinding stone', damage: 1.25, about: 'Every bolt does 25% more damage', done: 'Every bolt is razor sharp!' },
  coffee:  { lasts: 'night', cost: 4, name: 'Pot of coffee', speed: 1.5, about: 'Dwarf abilities charge 50% faster', done: 'The dwarves are wide awake!' },
  plate:   { lasts: 'run', cost: 7, name: 'Armor plating', takes: .7, most: 2, done: 'New armor plating is on!' },
  master:  { lasts: 'run', cost: 5, name: 'Master training', done: 'A dwarf is now a master!' },
  walls:   { lasts: 'run', cost: 6, name: 'Thicker walls', health: 20, most: 2, about: 'Every part can hold 20 more health', done: 'The walls are thicker!' },
  anvil:   { lasts: 'run', cost: 5, name: 'Second anvil', bolts: 3, most: 2, about: 'Every batch from the forge has 3 more bolts', done: 'A second anvil is ringing!' },
  shelves: { lasts: 'run', cost: 3, name: 'Hidden shelves', limit: 1.5, most: 1, about: 'Hold half as much again before wolves smell it', done: 'The loot is well hidden!' },
  hooks:   { lasts: 'run', cost: 3, name: 'Glowing lures', stays: 1.8, most: 1, about: 'Loot stays on the road almost twice as long', done: 'Loot will wait for you now!' },
};
export const SAVE = 3;                              // the last card: keep the silver
