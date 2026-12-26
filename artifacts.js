// Artifacts: after each night, everyone picks one of three. They last until the run ends.
// "most" is how many of the same one a player can hold.
export const ARTIFACTS = {
  // for the crossbows
  string:  { for: 'bow', name: 'Oiled string',    about: 'Your crossbow reloads 15% faster', most: 3 },
  head:    { for: 'bow', name: 'Heavy heads',     about: 'All your bolts do 35% more damage', most: 3 },
  pierce:  { for: 'bow', name: 'Needle points',   about: 'Your bolts pass through one more enemy', most: 2 },
  twin:    { for: 'bow', name: 'Triple nock',     about: 'Every fifth shot looses three bolts', most: 1 },
  cold:    { for: 'bow', name: 'Winter quiver',   about: 'Your basic bolts slow what they hit', most: 1 },
  magnet:  { for: 'bow', name: 'Lodestone hook',  about: 'Your hook grabs everything it passes', most: 1 },
  hide:    { for: 'bow', name: 'Troll-hide coat', about: 'Bites hurt you 40% less', most: 2 },
  thorns:  { for: 'bow', name: 'Barbed rail',     about: 'Wolves biting your end are hurt each time', most: 2 },
  luck:    { for: 'bow', name: 'Magpie charm',    about: 'Enemies you stop drop loot more often', most: 2 },
  wind:    { for: 'bow', name: 'Second wind',     about: 'You get back up twice as fast', most: 1 },
  bond:    { for: 'bow', name: 'Oath ring',       about: 'While the other shooter is down, you fire twice as fast', most: 1 },
  tar:     { for: 'bow', name: 'Tar rope',        about: 'Each loot you hook mends your end by 2', most: 2 },
  // for the wagon keeper
  recruit: { for: 'keeper', name: 'New hand',       about: 'A beginner dwarf joins the wagon', most: 4 },
  master:  { for: 'keeper', name: 'Hired specialist', about: 'A dwarf with one skill at 3 joins, but takes 4 silver', most: 2, silver: 4 },
  whet:    { for: 'keeper', name: 'Whetstone',      about: 'Every batch from the forge has one more bolt', most: 3 },
  hammer:  { for: 'keeper', name: 'Big hammer',     about: 'Your taps mend 30% more', most: 3 },
  bottle:  { for: 'keeper', name: 'Wide bottle',    about: 'Potions need 5 fewer gems', most: 2 },
  brew:    { for: 'keeper', name: 'Slow simmer',    about: 'Haste and Frost last half as long again', most: 2 },
  tea:     { for: 'keeper', name: 'Strong tea',     about: 'Every dwarf works 15% faster', most: 3 },
  boots:   { for: 'keeper', name: 'Quick boots',    about: 'Dwarves change jobs at once and learn faster', most: 1 },
  bands:   { for: 'keeper', name: 'Iron bands',     about: 'Every part can hold 15 more health', most: 3 },
  sand:    { for: 'keeper', name: 'Sand buckets',   about: 'Fires do half the damage', most: 1 },
  lantern: { for: 'keeper', name: 'Moon lantern',   about: 'Every night begins with a free moonstone', most: 2 },
  parcel:  { for: 'keeper', name: 'Shared supper',  about: 'Every potion also sends up 2 sharp bolts each', most: 2 },
};
export const forSeat = seat => Object.keys(ARTIFACTS).filter(k => ARTIFACTS[k].for === (seat === 'inside' ? 'keeper' : 'bow'));
