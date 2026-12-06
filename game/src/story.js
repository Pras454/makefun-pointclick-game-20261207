// story.js — Saltwick, its people and its puzzle chain. Every puzzle is solved from
// the story: Bram's lost spectacles, his dry store in the lobster trap, the dark loft,
// the snapped bell rope. Bram remembers what Mira did, and says so.

export const ITEMS = {
  notebook: { name: "Notebook", examine: "My notebook. Page one: 'The bell has not rung for three mornings. Find out why.' Underlined twice." },
  matches: { name: "Matches", examine: "Dry matches, kept in an oilskin pouch. Grandmother's rule: never climb a tower in the dark." },
  spectacles: { name: "Bram's spectacles", examine: "Round brass spectacles, one lens smelling faintly of mackerel." },
  crank: { name: "Winch crank", examine: "A heavy iron crank. Bram keeps it oiled, even when he cannot find his spectacles." },
  rope: { name: "Rope coil", examine: "Good hemp rope, dry as toast. Long enough to reach from the bell wheel to the loft floor." },
  oil: { name: "Oil can", examine: "Lamp oil. Enough for one lantern, if I do not spill it on my coat again." },
  lantern: { name: "Lantern", examine: "A harbour lantern, empty and cold. It wants oil first, then a match." },
  "lit-lantern": { name: "Lit lantern", examine: "Warm, steady light. The loft stairs will not trip me now." },
};

export function hintFor(state) {
  const f = state.flags;
  if (state.scene === "pier") return "Talk to Bram. The Morning Star is home because the bell rang.";
  if (!f.metBram) return "Talk to Bram the ferryman. He knows why the ferry cannot cross.";
  if (!f.spectaclesFound) return "Bram lost his spectacles somewhere fishy. Search the fish crates.";
  if (!f.spectaclesReturned) return "Give the spectacles back to Bram. Select them, then click him.";
  if (!f.trapRaised) return "Use Bram's crank on the winch to raise the lobster trap.";
  if (!f.trapLooted) return "Take the rope and oil from the raised trap.";
  if (!f.lanternTaken) return "Take the lantern hanging by the tower door.";
  if (!f.lanternLit) return "Fill the lantern with oil, then light it with the matches. Select one, then click the other in your bag, or use them on the lantern.";
  if (state.scene === "harbour") return "Carry the lit lantern through the tower door, up to the bell loft.";
  if (!f.ropeAttached) return "Tie the new rope to the bell wheel. Select the rope, then click the bell.";
  if (!f.bellRung) return "Pull the new rope. Ring the drowned bell.";
  return "Go down to the pier and see who the bell brought home.";
}

function bramTalk(api) {
  const f = api.flags;
  if (!f.metBram) {
    f.metBram = true;
    api.objective("Find Bram's spectacles in the fish crates");
    api.say([
      ["Bram", "Morning, Mira. Mind the fog — it has swallowed the Morning Star whole."],
      ["Mira", "The ferry still has not crossed? That is three mornings now."],
      ["Bram", "She steers by the harbour bell in fog. And the bell rope snapped on Tuesday, clean as a carrot."],
      ["Mira", "Then I will climb up and mend it."],
      ["Bram", "In the dark loft? You will fall and haunt me. Besides — I have lost my spectacles, and without them I cannot read the tide chart or find my own stores."],
      ["Mira", "Where did you last have them?"],
      ["Bram", "Sorting the catch at dawn. Somewhere fishy, girl. Somewhere very fishy."],
    ]);
    return;
  }
  if (f.spectaclesReturned && !f.trapRaised) {
    api.say([
      ["Bram", "Crank fits the winch by the quay, Mira. My dry store rides in that lobster trap — rope and lamp oil, safe from the damp."],
      ["Mira", "You hide your stores in a lobster trap?"],
      ["Bram", "Lobsters are honest. People borrow."],
    ]);
    return;
  }
  if (f.trapLooted && !f.bellRung) {
    api.say([
      ["Bram", "Rope, oil, lantern, matches. You have the whole of it, Mira. Up you go — and mind the third stair, it complains."],
    ]);
    return;
  }
  api.choice("Ask Bram about…", [
    {
      label: "The bell",
      run: () => api.say([
        ["Bram", "Cast in 1891, that bell. My grandfather swore it rang under water the year the harbour froze."],
        ["Mira", "The drowned bell."],
        ["Bram", "Aye. It has never once let a boat down. Until Tuesday."],
      ]),
    },
    {
      label: "The fog",
      run: () => api.say([
        ["Bram", "Fog like this, the channel markers vanish. A bell is a lighthouse you can hear."],
      ]),
    },
    {
      label: "Pickle the cat",
      run: () => api.say([
        ["Bram", "Pickle guards the crates. Last week she caught a gull twice her size and looked offended about it."],
      ]),
    },
  ]);
}

export const HOTSPOTS = {
  harbour: [
    {
      id: "cat", label: "Pickle the cat", verb: "Stroke", x: 208, y: 372, w: 84, h: 76, walkX: 300,
      action(api) {
        api.sfx("click");
        if (!api.flags.catStroked) {
          api.flags.catStroked = true;
          api.say([
            ["Mira", "Morning, Pickle. Guarding the mackerel again?"],
            ["", "Pickle accepts the tribute of one chin-scratch, then points her nose at the top crate, twice."],
            ["Mira", "…Are you trying to tell me something?"],
          ]);
        } else {
          api.say([["", "Pickle purrs like a small outboard motor. The top crate still has her full attention."]]);
        }
      },
    },
    {
      id: "crates", label: "fish crates", verb: "Search", x: 138, y: 428, w: 248, h: 126, walkX: 350,
      action(api, selected) {
        if (selected) return api.wrongUse(selected, "the fish crates");
        if (!api.flags.spectaclesFound) {
          api.flags.spectaclesFound = true;
          api.give("spectacles");
          api.objective("Return the spectacles to Bram");
          api.sfx("pickup");
          api.say([
            ["Mira", "Mackerel… mackerel… a boot? …There. Brass spectacles, chilling with the catch."],
            ["", "Taken: Bram's spectacles. Pickle looks extremely smug."],
          ]);
        } else {
          api.say([["Mira", "Only mackerel now. And one very judgmental cat."]]);
        }
      },
    },
    {
      id: "notice", label: "notice board", verb: "Read", x: 432, y: 356, w: 156, h: 140, walkX: 512,
      action(api) {
        api.say([
          ["Mira", "'Ferry 6 AM — weather permitting.' And under it, in Bram's hand: 'Fog. Bell?'"],
          ["Mira", "Three mornings of weather not permitting."],
        ]);
      },
    },
    {
      id: "bram", label: "Bram the ferryman", verb: "Talk to", x: 692, y: 362, w: 118, h: 196, walkX: 668,
      action(api, selected) {
        if (selected === "spectacles") {
          api.take("spectacles");
          api.flags.spectaclesReturned = true;
          api.give("crank");
          api.objective("Raise the lobster trap with the winch crank");
          api.sfx("pickup");
          api.say([
            ["Mira", "Found them, Bram. Chilling with the mackerel."],
            ["Bram", "Ha! There is the world again. Look at that — I can see the fog. I can see you. I can see Pickle pretending she found them."],
            ["Bram", "Now. The bell rope snapped, and my spare rope and lamp oil are stowed dry in the lobster trap off the quay. Take my crank — winch her up."],
            ["", "Taken: winch crank. Bram remembers this kindness; ferrymen always do."],
          ]);
          return;
        }
        if (selected) return api.wrongUse(selected, "Bram");
        bramTalk(api);
      },
    },
    {
      id: "winch", label: "winch and lobster trap", verb: "Use", x: 796, y: 428, w: 128, h: 128, walkX: 806,
      action(api, selected) {
        const f = api.flags;
        if (selected === "crank" && !f.trapRaised) {
          f.trapRaised = true;
          api.sfx("creak");
          api.objective("Take the rope and oil from the trap");
          api.say([
            ["Mira", "One turn… two… The trap is coming up, dripping and heavy."],
            ["", "Inside, wrapped in oilskin: a coil of dry rope and a can of lamp oil."],
          ]);
          return;
        }
        if (f.trapRaised && !f.trapLooted) {
          f.trapLooted = true;
          api.give("rope");
          api.give("oil");
          api.objective("Take the lantern by the tower door, fill and light it");
          api.sfx("pickup");
          api.say([
            ["Mira", "Rope for the bell, oil for the lantern. Bram's lobster-trap filing system works."],
            ["", "Taken: rope coil and oil can."],
          ]);
          return;
        }
        if (selected) return api.wrongUse(selected, "the winch");
        if (!f.spectaclesReturned) {
          api.say([["Mira", "A winch, and a lobster trap sunk off the quay. No crank, though — the handle is missing."]]);
        } else if (f.trapLooted) {
          api.say([["Mira", "The trap is empty now, except for one offended crab. Sorry, neighbour."]]);
        } else {
          api.say([["Mira", "The crank should fit this winch. Select it, then click here."]]);
        }
      },
    },
    {
      id: "lantern-hook", label: "harbour lantern", verb: "Take", x: 908, y: 436, w: 62, h: 76, walkX: 918,
      when: (state) => !state.flags.lanternTaken,
      action(api, selected) {
        if (selected) return api.wrongUse(selected, "the lantern");
        api.flags.lanternTaken = true;
        api.give("lantern");
        api.sfx("pickup");
        api.say([
          ["Mira", "The harbour lantern. Empty, of course. Oil first, then a match — in that order, or I light my own eyebrows."],
        ]);
      },
    },
    {
      id: "tower-door", label: "tower door", verb: "Open", x: 972, y: 442, w: 76, h: 114, walkX: 972,
      action(api, selected) {
        if (selected) return api.wrongUse(selected, "the tower door");
        if (!api.flags.lanternLit) {
          api.say([
            ["Mira", "The stairs inside are pitch black, and the third one complains. I need a lit lantern before I climb."],
          ]);
          return;
        }
        api.sfx("creak");
        api.goto("loft", 1010);
        api.say([
          ["Mira", "Up we go, lantern. Mind the third stair."],
          ["", "The bell loft smells of rope, dust and old bronze. The great bell hangs silent above the fog."],
        ]);
      },
    },
    {
      id: "ferry-fog", label: "the ferry in the fog", verb: "Look at", x: 1076, y: 376, w: 188, h: 104, walkX: 1040,
      action(api) {
        api.say([
          ["Mira", "There she is — the Morning Star, holding station in the fog, listening for a bell that will not ring."],
          ["Mira", "Hold on. I am coming up the tower."],
        ]);
      },
    },
  ],
  loft: [
    {
      id: "bell", label: "the drowned bell", verb: "Look at", x: 556, y: 70, w: 268, h: 340, walkX: 640,
      action(api, selected) {
        const f = api.flags;
        if (selected === "rope" && !f.ropeAttached) {
          f.ropeAttached = true;
          api.take("rope");
          api.objective("Pull the rope and ring the bell");
          api.sfx("creak");
          api.say([
            ["Mira", "Rope over the wheel, knot the way Bram taught me — twice round, tuck, pull."],
            ["Mira", "There. The drowned bell has a voice again, if I pull."],
          ]);
          return;
        }
        if (selected) return api.wrongUse(selected, "the bell");
        if (f.ropeAttached && !f.bellRung) {
          api.say([["Mira", "The new rope hangs ready. Pull it, Mira."]]);
        } else {
          api.say([
            ["Mira", "Cast in 1891. Verdigris, pigeon opinions, and a rope snapped clean through."],
            ["Mira", "It needs a new rope on the wheel before it can ring."],
          ]);
        }
      },
    },
    {
      id: "rope", label: "bell rope", verb: "Pull", x: 796, y: 138, w: 78, h: 404, walkX: 812,
      action(api, selected) {
        const f = api.flags;
        if (selected === "rope" && !f.ropeAttached) {
          const bell = HOTSPOTS.loft[0];
          return bell.action(api, selected);
        }
        if (selected) return api.wrongUse(selected, "the rope");
        if (!f.ropeAttached) {
          api.say([["Mira", "A frayed stub, too short to pull and too proud to admit it. The bell needs a new rope."]]);
          return;
        }
        if (!f.bellRung) {
          f.bellRung = true;
          f.ferryArrived = true;
          api.objective("Go down to the pier — the ferry is coming home");
          api.sfx("bell");
          api.say([
            ["", "Mira pulls. The wheel turns, the great bell swings —"],
            ["", "— and Saltwick hears it: one deep note, rolling out over the fog like a road being laid on the water."],
            ["Mira", "There! Hear that, Morning Star? Follow it home."],
          ]);
          return;
        }
        api.sfx("bell");
        api.say([["Mira", "Once more, for luck. The fog is already thinning."]]);
      },
    },
    {
      id: "window", label: "loft window", verb: "Look out", x: 258, y: 52, w: 236, h: 350, walkX: 376,
      action(api) {
        api.say([
          api.flags.bellRung
            ? ["Mira", "The fog is tearing like old cloth. And there — lights on the water. She heard it."]
            : ["Mira", "Fog to the horizon, and somewhere in it a ferry, listening."],
        ]);
      },
    },
    {
      id: "chart", label: "tide chart", verb: "Read", x: 88, y: 408, w: 266, h: 104, walkX: 300,
      action(api) {
        api.say([
          ["Mira", "'Tides · Saltwick.' Bram's pencil notes in the margin: 'Bell first. Then tea.'"],
          ["Mira", "Sound maritime doctrine."],
        ]);
      },
    },
    {
      id: "pigeons", label: "loft pigeons", verb: "Talk to", x: 424, y: 26, w: 104, h: 62, walkX: 470,
      action(api) {
        api.sfx("gull");
        api.say([
          ["Mira", "Morning, committee. Any objections to the bell ringing again?"],
          ["", "The pigeons consider the motion. It carries, three votes to none."],
        ]);
      },
    },
    {
      id: "gears", label: "clock gears", verb: "Look at", x: 40, y: 158, w: 150, h: 182, walkX: 210,
      action(api) {
        api.say([["Mira", "The tower clock gears, oiled and patient. Everything in this tower waits for somebody to pull a rope."]]);
      },
    },
    {
      id: "stairs", label: "stairs down", verb: "Climb down", x: 1112, y: 448, w: 112, h: 148, walkX: 1090,
      action(api, selected) {
        if (selected) return api.wrongUse(selected, "the stairs");
        api.sfx("creak");
        if (api.flags.bellRung) {
          api.goto("pier", 380);
          api.say([
            ["", "Down the complaining third stair, out into the thinning fog —"],
            ["", "— and the Morning Star is coming in, lights warm, horn answering the bell."],
          ]);
        } else {
          api.goto("harbour", 972);
          api.say([["Mira", "Down for now. The bell is not finished with me yet."]]);
        }
      },
    },
  ],
  pier: [
    {
      id: "cat-pier", label: "Pickle the cat", verb: "Stroke", x: 208, y: 372, w: 84, h: 76, walkX: 320,
      action(api) {
        api.say([
          ["Mira", "We did it, Pickle. Well — you found the spectacles. I did the climbing."],
          ["", "Pickle accepts full credit, as is traditional."],
        ]);
      },
    },
    {
      id: "bram-pier", label: "Bram the ferryman", verb: "Talk to", x: 492, y: 362, w: 118, h: 196, walkX: 468,
      action(api, selected) {
        if (selected) return api.wrongUse(selected, "Bram");
        if (!api.flags.endingSeen) {
          api.flags.endingSeen = true;
          api.objective("The ferry is home. Saltwick can have breakfast.");
          api.say([
            ["Bram", "There she is. Three mornings she waited, and one girl with a rope brought her home."],
            ["Mira", "One girl, one cat, and a ferryman who hides his stores in a lobster trap."],
            ["Bram", "And spectacles. Do not forget the spectacles — I can see the whole harbour again. I can see you are owed a breakfast."],
            ["Mira", "Bell first. Then tea. Your own doctrine, Bram."],
            ["Bram", "Ha! Come on then, Mira of the drowned bell. The Morning Star is home."],
          ], () => api.endGame());
        } else {
          api.say([["Bram", "Breakfast, Mira. The bell can mind the harbour for an hour."]]);
        }
      },
    },
    {
      id: "ferry", label: "the Morning Star", verb: "Look at", x: 590, y: 286, w: 470, h: 238, walkX: 660,
      action(api) {
        api.sfx("bell");
        api.say([
          ["Mira", "Lights in every window, passengers waving from the rail. She followed the bell straight home."],
        ]);
      },
    },
    {
      id: "lighthouse-pier", label: "the lighthouse", verb: "Look at", x: 104, y: 138, w: 108, h: 340, walkX: 260,
      action(api) {
        api.say([["Mira", "Lamp lit, bell rung, fog beaten. Saltwick is itself again."]]);
      },
    },
    {
      id: "lantern-post", label: "pier lantern", verb: "Look at", x: 264, y: 398, w: 74, h: 162, walkX: 330,
      action(api) {
        api.say([["Mira", "Pier lanterns lit early, in honour of a ferry. Or in honour of breakfast. Both, probably."]]);
      },
    },
  ],
};

// Using one inventory object on another: the lantern chain lives here.
export function combineItems(api, a, b) {
  const pair = [a, b].sort().join("+");
  if (pair === "lantern+oil") {
    api.flags.lanternFilled = true;
    api.take("oil");
    api.say([
      ["Mira", "Oil in, slowly… there. A full lantern, and only a little on my sleeve."],
      ["", "Now it wants a match."],
    ]);
    return true;
  }
  if (pair === "lantern+matches") {
    if (!api.flags.lanternFilled) {
      api.say([["Mira", "An empty lantern and a match make only a brief, embarrassing glow. Oil first."]]);
      return true;
    }
    api.take("lantern");
    api.give("lit-lantern");
    api.flags.lanternLit = true;
    api.objective("Climb the tower to the bell loft");
    api.sfx("match");
    api.say([
      ["", "The match flares, the wick catches, and the lantern blooms warm and steady."],
      ["Mira", "There we are. Now the tower stairs can complain all they like — I can see them."],
    ]);
    return true;
  }
  if (pair === "lit-lantern+matches") {
    api.say([["Mira", "It is already lit. Lighting it twice is how eyebrows are lost."]]);
    return true;
  }
  if (pair === "notebook+spectacles" || pair === "matches+notebook") {
    api.say([["Mira", "No. The notebook has suffered enough for literature."]]);
    return true;
  }
  return false;
}
