# War Wagon

A co-op game for three. Two players fire crossbows from the roof of a war wagon, and the third keeps the wagon going from inside.

The last spark of the great forge has to reach the mountain, and the only road runs through the Hollowwood. Survive seven nights.

**This is an early test version.** It has wolves, loot, sounds and losing. The three workbenches are new. Artifacts are not in yet.

## How to play

1. Everyone opens the game's link.
2. One player presses **Host a game** and reads out the five-character code.
3. The other two type the code, pick **Back crossbow** or **Inside the wagon**, and press **Join**.
4. When everyone is at the camp, the host presses **Set off**.

**Crossbows:** move the mouse or a finger to aim, and press to fire. Right-click, or press right on glowing loot, to throw the hook and pull it aboard. The hook never uses a bolt. Basic bolts never run out. Sharp bolts hit three times as hard: click the ammo panel, or press 1 and 2, to switch.

**Inside:** tap a damaged part of the wagon to repair it. **Peek** looks outside. There are three workbenches, one open at a time:

- **Dwarves:** move them between the forge (turns silver into sharp bolts), the healer (keeps the shooters on their feet) and repairs. The numbers on each dwarf show how good they are at each job, from 1 to 3, and dwarves learn by doing.
- **Potions:** match three gems to fill the bottle, then spend herbs to mend the wagon, speed up the crossbows or slow the wolves.
- **Runes:** when a fork is coming, spend a moonstone and solve the number puzzle to take the safe road.

**Practise inside the wagon** needs only one screen. There are no wolves, and loot arrives by itself.

If any part of the wagon reaches zero, the run is over.

## The files

- `index.html`: the main page, which connects everything else
- `rules.js`: every number and difficulty setting (raise the version number here and in `index.html` with each change)
- `connect.js`: join codes and passing updates between players
- `world.js`: the wagon and the road, run by the host's computer
- `roof.js`: the view from outside
- `inside.js`: the wagon keeper's screen
- `bench-dwarves.js`, `bench-potions.js`, `bench-runes.js`: the three workbenches
- `looks.js`: drawings
- `story.js`: the camp and the opening story
- `sounds.js`: every sound
- `vendor/mqtt.js`: [MQTT.js](https://github.com/mqttjs/MQTT.js), used under its MIT license

The files need a web server, so open the game from its link, not by double-clicking `index.html`.
