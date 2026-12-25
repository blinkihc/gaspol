# Game Brief: Gaspol

## In your words
"build a 2v2 arcade soccer game in a sunlit 3D park with toon-shaded kids, a dynamic sideline camera, snappy passes, bicycle kicks, slow-mo celebrations, explosive anime VFX, and day/night lighting."

**Pitch:** Lob the ball to your friend, leap, and blast a slow-motion bicycle kick into the net before the park lamps come on.

**Genre:** arcade sports (2v2 soccer)

**Controls:** Tablet: joystick on the left, Tembak / Oper / Lambung / Gocek buttons on the right. Keyboard: WASD or arrows, Space shoot, J pass, K lob, L trick or tackle.

**Question:** Is setting up a bicycle kick with a lob fun enough to want again and again?

**Hooks:** Lob, then a timed bicycle kick in slow motion.

**Intent:** *payoff builds* (you said: slow-mo celebrations, explosive VFX)

## Look and references
- Look: sunlit 3D park, toon-shaded kids with ink outlines and big hair shapes; coral team against teal team; warm greens by day, blue night with pools of lamp light; anime bursts, rings and speed lines. *(guessed: palette)*
- References: none named for this build; your two earlier links set the kind of game only.
- View: 3D · Camera: dynamic sideline camera that follows, pushes in near goal and cuts low for bicycle kicks.

## First minute
You kick off with the ball and a hint shows how to run. The next hints ask for a pass, then a lob. A ring on the grass shows where the lob lands, and pressing Tembak there fires the first bicycle kick *(guessed)*.

## Challenge
Rivals start slower and press harder as the clock runs. While one rival chases, the other drops back to guard the goal, so plain shots are often saved. First to 5 goals wins, and a tie at full time goes to a golden goal *(guessed)*.

## Core loop
- Win the ball with a tackle, pass to open space, lob, finish.
- Passes and tricks fill the Gaspol meter; a full meter turns the next shot into a fire shot.
- A goal gives a slow-motion celebration, then the other team kicks off.

## Goal & fail state
- Win: 5 goals first, or ahead when the 2:00 clock ends. Lose: the rivals do it first. Play again at once.

## Features
- [x] 2v2 match with rivals and a teammate who move by themselves
- [x] Snappy passes that switch control to the receiver
- [x] Lob and timed bicycle kick with slow motion
- [x] Trick on the ball, slide tackle off it
- [x] Slow-mo goal celebration with a circling camera
- [x] Anime VFX: bursts, shock rings, trails, speed lines, fire shot
- [x] Day to night lighting during the match, with a button to change it
- [x] Touch controls and keyboard

## Keep
-

## Avoid
- Copying the names, characters or screens of Tarkam or Bicycle Kicks

## Out of scope
- Real teams, leagues and seasons: grow it
- Online matches: needs a server

## Build order
1. The whole 2v2 match, from kickoff to a result, with the bicycle kick.

---
**Kill condition:** if a bicycle kick is not worth a second try after two tuning rounds. *(guessed)*

**Who it's for / what they feel:** casual tablet players who want a two-minute match and a big moment. *(guessed)*
