# Bhaskara healing candle

First spell candle. Tracking: `web3d-space-qb1`.

## Spell

- **Mantra:** Om Bhaskaraya Namaha — ॐ भास्कराय नमः (salutation to Bhaskara, the sun as light-maker). Used here as the "golden hands of healing light" mantra.
- **Companion (whole-body variant):** Om Arkaya Namaha — ॐ अर्काय नमः. The session notes heard this as "Arkaraya"; the traditional Surya Namaskar form is _Arkaya_. Confirm which one is meant before it goes on a candle.
- **Charging:** chanted into the wax for the full make (about an hour).
- **Use:** chant as it is lit, then work with the hands.

## Form

- Caduceus as a pillar: central staff, two serpents in a double helix. The snakes read as real snakes (scales, heads).
- DNA motif: rungs between the two serpent bodies, like base pairs.
- Sun crowns the staff. The wick comes out of the centre of the sun, so lighting the candle lights the sun.
- No wings (they would be thin, fragile, and the first thing to slump).
- Mantra goes on the base band. Add it in CAD after Meshy — generated models do not produce legible Devanagari.

## Pipeline

1. **Image** (optional): Midjourney, prompt below.
2. **Mesh:** Meshy v2 API, mesh only, GLB + STL.
   - from the image: `bun scripts/meshy.ts image cad/candles/bhaskara-healing <image> --name v1`
   - straight from text: `bun scripts/meshy.ts text cad/candles/bhaskara-healing --name v1` (uses `prompt.txt`)
   - needs `MESHY_API_KEY` in `.env` (Meshy Pro plan or higher). About 20 credits per mesh.
3. **CAD pass:** scale, flat base, 3 mm wick bore down the axis, mantra band.
4. **Render:** the viewer supplies the wax material, so colour is a viewer setting, not part of the mesh.

### Midjourney prompt

> carved wax pillar candle in the shape of a caduceus, two realistic scaled serpents coiled in a double helix around a central staff, short rungs between the serpents like a DNA strand, a radiant sun disc with chunky flame rays on top, round stepped base, single solid sculpture, smoky black translucent wax, product photo, front view, centred, plain grey studio background, soft even light --ar 2:3 --style raw

Plain background, front view and even light matter more than mood: Meshy reads the silhouette.

## Wax and wick

Open question from the session: print the candle directly in wax, or print a master and pour.

- **"Castable wax" resin is not candle wax.** It is a UV photopolymer with some wax filler. Curing hardens the resin; it does not remove it. It does not wick, and burning it gives off acrylate fumes. Do not burn it.
- **Real printed wax exists** (wax-jet printers, wax filament), but those are hard, high-melt casting waxes made to burn out in a kiln, not to feed a wick. Untested as a candle; test one outdoors before trusting it.
- **Known-good route:** print the master in any material → silicone mould → pour beeswax or soy with the wick set in. An hour's pour is also the hour of chanting. Wax takes dye, so smoky black is easy.

Design rules that hold for either route:

- Keep the staff at least 20 mm thick with the wick on its axis; the snakes are relief on that core, not free-standing coils.
- Rungs short and thick (3 mm or more). No undercuts a silicone mould cannot release.
- Detail smaller than about 0.5 mm will not survive a pour.
