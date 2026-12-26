# War Wagon

A co-op game for three. Two players fire crossbows from the roof of a war wagon, and the third keeps the wagon going from inside.

**This is the first test version.** Three players join with a code and share one wagon. There are no monsters, loot or workbenches yet.

## How to play

1. Everyone opens the game's link.
2. One player presses **Host a game** and reads out the five-character code.
3. The other two type the code, pick **Back crossbow** or **Inside the wagon**, and press **Join**.

Crossbows: move the mouse or a finger to aim, and press to fire. Inside: tap a damaged part of the wagon to repair it, and use **Peek** to look outside.

## The files

- `index.html`: the main page, which connects everything else
- `rules.js`: every number and difficulty setting
- `connect.js`: join codes and passing updates between players
- `world.js`: the wagon and the road, run by the host's computer
- `roof.js`: the view from outside
- `inside.js`: the wagon keeper's screen
- `looks.js`: drawings
- `vendor/mqtt.js`: [MQTT.js](https://github.com/mqttjs/MQTT.js), used under its MIT license

The files need a web server, so open the game from its link, not by double-clicking `index.html`.
