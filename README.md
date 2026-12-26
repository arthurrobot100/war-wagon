# War Wagon

A co-op game for three. Two players fire crossbows from the roof of a war wagon, and the third keeps the wagon going from inside.

The last spark of the great forge has to reach the mountain, and the only road runs through the Hollowwood. Survive seven nights.

**This is an early test version.** It has wolves, loot, sounds and losing. The workbench puzzles, rune forks and artifacts are not in yet.

## How to play

1. Everyone opens the game's link.
2. One player presses **Host a game** and reads out the five-character code.
3. The other two type the code, pick **Back crossbow** or **Inside the wagon**, and press **Join**.
4. When everyone is at the camp, the host presses **Set off**.

**Crossbows:** move the mouse or a finger to aim, and press to fire. Shoot glowing loot to pull it aboard. Basic bolts never run out. Sharp bolts hit three times as hard.

**Inside:** tap a damaged part of the wagon to repair it. Spend silver on sharp bolts and herbs on mending potions. **Peek** looks outside.

If any part of the wagon reaches zero, the run is over.

## The files

- `index.html`: the main page, which connects everything else
- `rules.js`: every number and difficulty setting (raise the version number here and in `index.html` with each change)
- `connect.js`: join codes and passing updates between players
- `world.js`: the wagon and the road, run by the host's computer
- `roof.js`: the view from outside
- `inside.js`: the wagon keeper's screen
- `looks.js`: drawings
- `story.js`: the camp and the opening story
- `sounds.js`: every sound
- `vendor/mqtt.js`: [MQTT.js](https://github.com/mqttjs/MQTT.js), used under its MIT license

The files need a web server, so open the game from its link, not by double-clicking `index.html`.
