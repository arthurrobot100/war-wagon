// Artifacts: after each night, everyone picks one of three. They last until the run ends.
// "most" is how many of the same one a player can hold.
export const ARTIFACTS = {
  // for the crossbows
  string:  { for: 'bow', name: 'Oiled string',    about: 'Your crossbow reloads 25% faster', most: 3 },
  head:    { for: 'bow', name: 'Heavy heads',     about: 'All your bolts do 50% more damage', most: 3 },
  pierce:  { for: 'bow', name: 'Needle points',   about: 'Your bolts pass through two more enemies', most: 2 },
  twin:    { for: 'bow', name: 'Triple nock',     about: 'Every third shot fires three bolts', most: 1 },
  cold:    { for: 'bow', name: 'Winter quiver',   about: 'Your basic bolts slow what they hit', most: 1 },
  magnet:  { for: 'bow', name: 'Lodestone hook',  about: 'Your hook grabs everything it passes', most: 1 },
  hide:    { for: 'bow', name: 'Troll-hide coat', about: 'Bites and arrows hurt you half as much', most: 2 },
  thorns:  { for: 'bow', name: 'Barbed rail',     about: 'Wolves biting your end are hurt each time', most: 2 },
  luck:    { for: 'bow', name: 'Magpie charm',    about: 'Enemies you stop drop loot much more often', most: 2 },
  wind:    { for: 'bow', name: 'Second wind',     about: 'You tire half as fast. When the other shooter falls, nothing can hurt that end until he is up', most: 1 },
  bond:    { for: 'bow', name: 'Oath ring',       about: 'While the other shooter is down, his crossbow fires by itself each time you shoot', most: 1 },
  tar:     { for: 'bow', name: 'Tar rope',        about: 'Each loot you hook mends your end by 4', most: 2 },
  // for the wagon keeper
  recruit: { for: 'keeper', name: 'New hand',       about: 'A beginner dwarf joins. Put him with another dwarf to cut that wait by about a third', most: 4 },
  master:  { for: 'keeper', name: 'Hired specialist', about: 'A dwarf with one skill at 3 joins, but takes 4 silver', most: 2, silver: 4 },
  whet:    { for: 'keeper', name: 'Whetstone',      about: 'Every batch from the forge has 4 more bolts', most: 3 },
  hammer:  { for: 'keeper', name: 'Big hammer',     about: 'Your taps mend 50% more', most: 3 },
  bottle:  { for: 'keeper', name: 'Wide bottle',    about: 'Potions need 6 fewer gems', most: 2 },
  brew:    { for: 'keeper', name: 'Slow simmer',    about: 'Haste and Frost last 50% longer', most: 2 },
  tea:     { for: 'keeper', name: 'Strong coffee',  about: 'Every dwarf ability charges 25% faster', most: 3 },
  boots:   { for: 'keeper', name: 'Quick boots',    about: 'Dwarves change jobs instantly and learn twice as fast', most: 1 },
  bands:   { for: 'keeper', name: 'Iron bands',     about: 'Every part can hold 25 more health', most: 3 },
  sand:    { for: 'keeper', name: 'Sand buckets',   about: 'Fires do half the damage', most: 1 },
  lantern: { for: 'keeper', name: 'Moon lantern',   about: 'Every night begins with a free moonstone', most: 2 },
  parcel:  { for: 'keeper', name: 'Shared supper',  about: 'Every potion also sends up 4 Sharp bolts each', most: 2 },
};
export const forSeat = seat => Object.keys(ARTIFACTS).filter(k => ARTIFACTS[k].for === (seat === 'inside' ? 'keeper' : 'bow'));
