// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is setting up a bicycle kick with a lob fun enough to want again and again?
// Date: 2026-12-25
// Every tuning value lives here, each with value, min, max and step, read live through tune.<name>.
window.CONFIG = {
  seed: 1,
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // match
  match_time: { value: 120, min: 30, max: 600, step: 10 },      // seconds
  goals_to_win: { value: 5, min: 1, max: 10, step: 1 },
  // running
  jog_speed: { value: 5.4, min: 3, max: 9, step: 0.1 },         // metres a second
  sprint_speed: { value: 7.9, min: 4, max: 12, step: 0.1 },     // stick pushed far, or Shift
  start_accel: { value: 30, min: 8, max: 60, step: 1 },         // first steps, metres a second squared
  top_accel: { value: 9, min: 2, max: 40, step: 1 },            // close to full sprint
  brake: { value: 34, min: 8, max: 80, step: 1 },
  grip: { value: 38, min: 8, max: 90, step: 1 },                // how sharply a run can bend
  touch_jog: { value: 0.3, min: 0.12, max: 0.6, step: 0.02 },   // seconds between touches of the ball
  touch_sprint: { value: 0.46, min: 0.2, max: 0.8, step: 0.02 },
  turn_ball: { value: 13, min: 5, max: 25, step: 0.5 },         // radians a second: how fast a foot brings the ball round
  kick_wind: { value: 0.09, min: 0, max: 0.3, step: 0.01 },     // the leg goes back before the ball leaves
  dribble_slow: { value: 0.92, min: 0.5, max: 1, step: 0.01 },  // speed share with the ball
  // passing and lobs
  pass_speed: { value: 17, min: 8, max: 30, step: 0.5 },
  pass_home: { value: 4.5, min: 0, max: 12, step: 0.5 },        // how hard a pass bends to its receiver
  lob_time: { value: 1.05, min: 0.6, max: 1.8, step: 0.05 },    // seconds in the air
  // shooting
  shot_speed: { value: 17, min: 8, max: 30, step: 0.5 },
  shot_charge: { value: 7, min: 0, max: 15, step: 0.5 },        // extra speed at full charge
  curl: { value: 11, min: 0, max: 30, step: 0.5 },              // sideways pull on a shot while the stick is held across it
  charge_time: { value: 0.65, min: 0.2, max: 2, step: 0.05 },
  fire_speed: { value: 29, min: 15, max: 45, step: 0.5 },
  // bicycle kick
  bike_reach: { value: 2.1, min: 0.8, max: 4, step: 0.1 },      // metres to the ball
  bike_buffer: { value: 0.45, min: 0.1, max: 1, step: 0.05 },   // an early press still counts
  bike_speed: { value: 27, min: 12, max: 45, step: 0.5 },
  bike_slow: { value: 0.3, min: 0.1, max: 1, step: 0.05 },      // game speed during the leap
  // tackles and tricks
  slide_speed: { value: 11, min: 6, max: 18, step: 0.5 },
  slide_reach: { value: 1.15, min: 0.5, max: 2, step: 0.05 },
  trick_exit: { value: 7, min: 3, max: 12, step: 0.5 },         // metres a second out of a move
  trick_wait: { value: 1.3, min: 0.3, max: 4, step: 0.1 },
  // Gaspol meter, out of 100
  meter_pass: { value: 18, min: 0, max: 100, step: 1 },
  meter_trick: { value: 14, min: 0, max: 100, step: 1 },
  meter_tackle: { value: 14, min: 0, max: 100, step: 1 },
  meter_behind: { value: 1.6, min: 1, max: 4, step: 0.1 },      // fills faster while you trail
  // rivals: they go from start to end over the match clock
  ai_speed_start: { value: 0.74, min: 0.4, max: 1.3, step: 0.01 },
  ai_speed_end: { value: 0.95, min: 0.4, max: 1.4, step: 0.01 },
  ai_think: { value: 0.48, min: 0.1, max: 1.2, step: 0.02 },    // seconds between decisions
  ai_shoot: { value: 0.36, min: 0, max: 1, step: 0.05 },
  ai_bike: { value: 0.45, min: 0, max: 1, step: 0.05 },
  ai_slide: { value: 0.45, min: 0, max: 4, step: 0.1 },          // slides a second when in reach
  block_chance: { value: 0.5, min: 0, max: 1, step: 0.02 },     // a field kid in the way of a shot
  // the keepers, who play by themselves
  keep_react: { value: 0.17, min: 0, max: 0.6, step: 0.01 },    // seconds before they move for a shot
  keep_react_bike: { value: 0.21, min: 0, max: 0.8, step: 0.01 },
  keep_dive: { value: 6, min: 2, max: 12, step: 0.1 },        // metres a second, sideways
  keep_wind: { value: 0.32, min: 0, max: 0.8, step: 0.02 },      // the throw or punt starts before the ball leaves
  keep_reach: { value: 0.5, min: 0.3, max: 1.5, step: 0.02 },  // gloves to ball
  keep_catch: { value: 21, min: 8, max: 30, step: 0.5 },      // slower than this is held, faster is punched away
  keep_smother: { value: 2.2, min: 0, max: 8, step: 0.2 },      // chances a second to take the ball off a close dribbler
  // celebration
  goal_slow: { value: 0.28, min: 0.1, max: 1, step: 0.02 },
  goal_slow_time: { value: 1.5, min: 0.2, max: 4, step: 0.1 },  // real seconds
  replay: { value: 1, min: 0, max: 1, step: 1 },                // show each goal again
  party_time: { value: 6.2, min: 2, max: 10, step: 0.2 },       // real seconds, slow part included
  shake: { value: 1, min: 0, max: 2, step: 0.1 },
};
