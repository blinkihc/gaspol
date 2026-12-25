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
  run_speed: { value: 6.6, min: 3, max: 12, step: 0.1 },        // metres a second
  run_accel: { value: 13, min: 3, max: 30, step: 0.5 },         // how fast a kid reaches speed
  dribble_slow: { value: 0.92, min: 0.5, max: 1, step: 0.01 },  // speed share with the ball
  // passing and lobs
  pass_speed: { value: 17, min: 8, max: 30, step: 0.5 },
  pass_home: { value: 4.5, min: 0, max: 12, step: 0.5 },        // how hard a pass bends to its receiver
  lob_time: { value: 1.05, min: 0.6, max: 1.8, step: 0.05 },    // seconds in the air
  // shooting
  shot_speed: { value: 17, min: 8, max: 30, step: 0.5 },
  shot_charge: { value: 7, min: 0, max: 15, step: 0.5 },        // extra speed at full charge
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
  trick_speed: { value: 11, min: 6, max: 18, step: 0.5 },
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
  ai_slide: { value: 0.7, min: 0, max: 4, step: 0.1 },          // slides a second when in reach
  save_chance: { value: 0.78, min: 0, max: 1, step: 0.02 },     // the guard against a soft shot
  save_bike: { value: 0.16, min: 0, max: 1, step: 0.02 },
  // celebration
  goal_slow: { value: 0.28, min: 0.1, max: 1, step: 0.02 },
  goal_slow_time: { value: 1.5, min: 0.2, max: 4, step: 0.1 },  // real seconds
  party_time: { value: 5.2, min: 2, max: 10, step: 0.2 },       // real seconds, slow part included
  shake: { value: 1, min: 0, max: 2, step: 0.1 },
};
