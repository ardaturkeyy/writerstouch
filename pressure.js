// Pen pressure for graphic tablets and digital pens. Every tool gives way in its own way, because every tip is made of something else:
// wax crumbles, hard acrylic keeps its width and opens a valve, felt lets go of more ink, a sponge flattens and pours, a cap opens bit by bit.
// Each pair is [barely touching, pushed all the way]. In between, at a normal hand, everything is 1 and the tool writes as it does with a mouse.
// w: width, h: the thin side of a chisel, load: how closed the line is (added), wet, drip, use: paint used up,
// give: how early it reacts (below 1 = soft tip, above 1 = stiff), valve: hard pushing pumps paint into the tip. Cans: out, spit.
const FEEL = {
  sakura: { w: [.74, 1.07], load: [-.62, .12], use: [.4, 1.4], give: 1.25, t: 'Wax: barely touch and only the bumps of the wall take color, push and it closes.' },
  streak: { w: [.7, 1.05], load: [-.75, .16], use: [.35, 1.5], give: 1.5, t: 'Dry chalk stick: needs a heavy hand, otherwise the wall shows through.' },
  markal: { w: [.55, 1.14], load: [-.58, .14], use: [.4, 1.5], give: 1.2, t: 'Round crayon: a light hand draws with the point only, a heavy one flattens it.' },
  molotow: { w: [.93, 1.02], h: [.6, 1.06], load: [-.3, .08], wet: [.55, 1.45], drip: [.1, 2.6], use: [.6, 1.5], give: 1.1, valve: .8, t: 'Hard tip: the width stays, but push hard and the valve pumps paint until it runs.' },
  posca: { w: [.95, 1.01], h: [.65, 1.04], load: [-.36, .1], wet: [.5, 1.3], drip: [.1, 1.8], use: [.6, 1.3], give: 1.25, valve: .86, t: 'Stiff tip: a light hand leaves streaks, a firm one lays flat color.' },
  otr060: { w: [.86, 1.01], h: [.4, 1.5], load: [-.28, .08], wet: [.6, 1.4], drip: [.1, 2.4], use: [.55, 1.5], valve: .82, t: 'Long blade: a light hand rides on the edge, pushing bends it open.' },
  px30: { w: [.88, 1.05], h: [.6, 1.1], load: [-.26, .08], wet: [.6, 1.5], drip: [.1, 2.6], use: [.6, 1.5], valve: .8, t: 'Valve tip: push it down and oily paint floods the felt.' },
  krink: { w: [.46, 1.24], load: [-.16, .06], wet: [.6, 1.3], drip: [.05, 4], use: [.4, 2.2], give: 0.95, t: 'Soft dabber: whisper-thin when you float, and it pours when you lean on it.' },
  grog: { w: [.38, 1.28], load: [-.12, .05], wet: [.65, 1.25], drip: [.05, 4.5], use: [.35, 2.4], give: 0.9, t: 'Big sponge: goes from a thin line to a puddle.' },
  grog10: { w: [.52, 1.3], load: [-.14, .05], wet: [.65, 1.25], drip: [.05, 3.6], use: [.4, 2.1], give: 0.95, t: 'Small sponge: spreads a lot for its size, and drips on demand.' },
  pilot: { w: [.8, 1.1], h: [.72, 1.12], load: [-.3, .14], wet: [.5, 1.6], drip: [.1, 2.6], use: [.45, 1.8], give: .9, t: 'Soaked felt: squeeze it on the wall and it lets go of more ink.' },
  magic: { w: [.84, 1.07], h: [.7, 1.1], load: [-.3, .12], wet: [.55, 1.5], drip: [.1, 2.2], use: [.5, 1.6], t: 'Firm felt: a bit wider and a lot darker when you push.' },
  flowpen: { w: [.86, 1.09], h: [.7, 1.15], load: [-.2, .08], wet: [.6, 1.35], drip: [.15, 4], use: [.5, 2.2], give: .8, valve: .74, t: 'Runny ink: the lightest push already opens the tap.' },
  magnum: { w: [.92, 1.03], h: [.55, 1.05], load: [-.5, .2], wet: [.45, 1.4], drip: [0, 1.6], use: [.5, 1.4], give: 1.4, t: 'Dense, dry felt: streaks under a light hand, solid only when you mean it.' },
  edding: { w: [.9, 1.04], h: [.6, 1.1], load: [-.34, .12], wet: [.55, 1.45], drip: [.1, 2.2], use: [.5, 1.6], give: 1.1, t: 'Firm wide felt: the edge writes first, push to get the full width closed.' },
  prism: { w: [.44, 1.25], load: [-.14, .05], wet: [.6, 1.25], drip: [.05, 3.8], use: [.4, 2.1], give: 0.95, t: 'Soft dabber: float for thin lines, lean on it and all colors run.' },
  fade: { w: [.93, 1.02], h: [.55, 1.1], load: [-.3, .08], wet: [.55, 1.4], drip: [.1, 2.4], use: [.6, 1.5], valve: .8, t: 'Hard tip with a valve: push to flood it.' },
  mirror: { w: [.42, 1.26], load: [-.1, .05], wet: [.7, 1.3], drip: [.05, 4.2], use: [.4, 2.3], give: 0.9, t: 'Soft dabber full of liquid chrome: pours the moment you lean on it.' },
  twin: { w: [.7, 1.18], load: [-.3, .08], wet: [.55, 1.4], drip: [.1, 2.2], use: [.55, 1.5], valve: .82, t: 'Two small tips: both lines swell together.' },
  flood: { w: [.3, 1.3], load: [-.08, .04], wet: [.75, 1.2], drip: [.05, 5], use: [.3, 2.6], give: 0.85, t: 'Huge sponge: the widest range in the box, and it always wants to pour.' },
  blade: { w: [.8, 1.01], h: [.5, 2.1], load: [-.24, .08], wet: [.6, 1.4], drip: [.1, 2.4], use: [.5, 1.6], valve: .86, t: 'Thin blade: it bends under a heavy hand, and hairlines get body.' },
  // cans: how the valve opens
  black: { w: [.82, 1.08], out: [.3, 1.3], spit: [7, 1], give: .6, t: 'High pressure: spits at first, then it is all there at once.' },
  gold: { w: [.66, 1.06], out: [.1, 1.45], spit: [1.6, 1], give: 1.1, t: 'Low pressure: follows your finger evenly, from mist to full.' },
  mtn94: { w: [.62, 1.05], out: [.08, 1.45], spit: [1.3, 1], give: 1.15, t: 'Soft valve: the finest control of all cans.' },
  hardcore: { w: [.84, 1.12], out: [.32, 1.35], spit: [8, 1.6], drip: [.4, 1.6], give: .55, t: 'High pressure: on or off, and it runs when it is on.' },
  belton: { w: [.5, 1.32], out: [.16, 1.5], spit: [1.6, 1], t: 'Dual pressure: soft for thin lines, all the way down for wide fills.' },
  rusto: { w: [.74, 1.1], out: [.16, 1.4], spit: [4, 1.3], drip: [.4, 1.9], t: 'Runny gloss: push and it soon starts to run.' },
  krylon: { w: [.72, 1.08], out: [.18, 1.35], spit: [6, 1.6], give: .85, t: 'Old valve: spits when you are shy with it.' },
  mega: { w: [.86, 1.14], out: [.38, 1.35], spit: [7, 1.2], drip: [.5, 1.5], give: .5, t: 'Very high pressure: hardly any middle, it wants to go.' },
};
// What the tool does at this pressure. null: a mouse, a finger or a pen that knows no pressure. Then nothing changes.
const EVEN = { w: 1, h: 1, load: 0, wet: 1, drip: 1, use: 1, out: 1, spit: 1, valve: 0 };
function feelOf(m, p) {
  const f = p == null ? null : FEEL[m.id]; if (!f) return EVEN; const q = Math.min(1, Math.max(0, p)) ** (f.give || 1), at = (k, one = 1) => { const r = f[k]; return !r ? one : q < .5 ? r[0] + (one - r[0]) * (q * 2) ** .85 : one + (r[1] - one) * (q - .5) * 2 };
  return { w: at('w'), h: at('h'), load: at('load', 0), wet: at('wet'), drip: at('drip'), use: at('use'), out: at('out'), spit: at('spit'), valve: f.valve && p > f.valve ? (p - f.valve) / (1 - f.valve) : 0 };
}
