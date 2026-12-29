# War Wagon

A co-op game for three. Two players fire crossbows from the roof of a war wagon, and the third keeps the wagon going from inside.

The last spark of the great forge has to reach the mountain, and the only road runs through the Hollowwood. Survive seven nights.

Each of the seven nights adds something: wolves and wisps, bone archers and spells, forks in the road, swarms and thieves, armored wolves, packs at both ends, and the vampire lord. Between nights, everyone picks an artifact, and the crew votes on one thing to buy with the shared silver. When a run ends, everything starts again.

After a win, the host can pick a harder road at camp. Each adds a new rule and keeps the ones before it.

## How to play

1. Everyone opens the game's link.
2. One player picks a place, presses **Host a game** and reads out the five-character code.
3. The others type the code, pick a different place and press **Join**. The host can put a bot in any empty place.
4. When everyone is at the camp, the host presses **Ride out**.

**Crossbows:** move the mouse or a finger to aim, and press to fire. You can aim up and over the roof, so either crossbow can hit bats. Right-click, or press right on glowing loot, to throw the hook and pull it aboard. The hook also clears rocks off the road before they hit the wagon. Press 1 to 4, or click the panel, to change bolts. Basic bolts never run out, but firing them without a break tires your dwarf and weakens them. Bolts from the forge always hit at full strength.

**Inside:** tap a damaged part of the wagon to repair it, or a burning one to put it out. **Peek** looks outside. Carrying too much of anything draws wolves: spend it before the countdown ends and they lose the scent. There are three workbenches, one open at a time:

- **Dwarves:** each station charges an ability, and more dwarves charge it faster. Tap a full one to use it: the forge sends up bolts for silver, the healer heals and rests the shooters, and repairs fix and brace the weakest part. Dwarves learn by doing.
- **Potions:** match three gems to fill the bottle, then spend herbs to mend the wagon, speed up the crossbows or slow the wolves.
- **Bubbles:** some enemies come in a bubble, and only the matching bolt breaks it. The numbers beside each shooter's health show how many Sharp, Frost and Fire bolts he has left.
- **Runes:** from night 2, a random recipe of four runes shows inside, and rune stones drift past outside. Call out the next rune, and a shooter hooks it with a right-click. A wrong one starts the recipe over. All four charge a spell, and you pick which when you cast it: Storm for everything on the ground, Ward for everything in the air, or Swift hands for the dwarves. When a fork is coming, spend a moonstone and solve the number puzzle to take the safe road.

**Play on your own, with bots** fills the other two places with bots.

**Practice inside the wagon** needs only one screen. There are no wolves, and loot arrives by itself.

If any part of the wagon reaches zero, the run is over. The host can start at a later night from the camp, to try things out.

## The files

- `index.html`: the main page, which connects everything else
- `rules.js`: every number and difficulty setting (raise the version number here and in `index.html` with each change)
- `connect.js`: join codes and passing updates between players
- `world.js`: the wagon, the enemies and the rules, run by the host's computer
- `view.js`: what each screen knows, filled in smoothly between updates
- `artifacts.js`: every artifact
- `roof.js`: the view from outside
- `inside.js`: the wagon keeper's screen
- `shop.js`: what the camp sells, how long each thing lasts and what it costs
- `log.js`: the record of each run that the host can download from the end screen
- `bench-dwarves.js`, `bench-potions.js`, `bench-runes.js`: the three workbenches
- `looks.js`: drawings
- `story.js`: the camp and the opening story
- `ending.js`: the victory ending
- `bots.js`: the bots, and how good they are
- `sounds.js`: every sound
- `vendor/mqtt.js`: [MQTT.js](https://github.com/mqttjs/MQTT.js), used under its MIT license

The files need a web server, so open the game from its link, not by double-clicking `index.html`.
