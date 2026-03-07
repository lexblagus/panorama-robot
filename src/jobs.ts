export type Job = {
  name: string;
  active: boolean;
  prompt: string;
  generateImage?: boolean;
  uploads?: string[];
  saveAs?: string;
  model?: string;
};

export default (): Job[] => {
  const absolutePathPrefix =
    "/Users/blagus/Gallery/Photos/Panorama/05 Global Megacity Panorama/repo";
  const refsR1Folder = "refs/R1";
  const generatedFolder = "outputs/generated";
  const generationPrefix = "009";
  const imageSuffix = ".png";
  const notProvided = "(not provided)";
  const wip = "This is a work in progress. Please don't do anything.";

  const passes = 1;
  let fileIndex = 58; // <!> IMPORTANT: so you do not overwrite previous images

  const base: Job = {
    name: "Work in progress",
    active: true,
    model: "Thinking",
    generateImage: true,
    uploads: [],
    prompt: wip,
    saveAs: "outputs/generated/009-16-tile5.png",
  };

  const R1 = {
    tile1: "128-tile1",
    tile2: "129-tiles2to4",
    tile3: "129-tiles2to4",
    tile4: "129-tiles2to4",
    tile5: "130-tile5",
    tile6: "131-tiles6to8",
    tile7: "138-tile7-tarmak",
    tile8: "131-tiles6to8",
    tile9: "132-tile9",
  };

  const prompts = {
    master:
      "Photorealistic ultra-wide megacity panorama captured during **golden hour**, late afternoon approaching early sunset, viewed from a **fixed elevated aerial perspective** at realistic drone or rooftop height. Broad city coverage rendered with **rectilinear optics and telephoto-like depth compression**, producing dense stacking of buildings and visually compressed distances. No fisheye, no barrel distortion, and no exaggerated wide-angle perspective.\nNON-MIRRORED OUTPUT: do NOT flip horizontally.\nCoherent two-point perspective implied along the horizon; verticals remain straight (no keystone).\nHorizon physics, camera height, pitch, and **vertical framing** are consistent and immutable across all images.\n\nThe panorama follows a **strictly monotonic lateral ambiance gradient from left to right**, encoded through lighting behavior, color temperature, air clarity, surface grime/material wear, and contrast (air remains clear; no atmospheric veil/blanket). This gradient evolves progressively from Tile 1 to Tile 9 and must **never reverse, oscillate, or locally reset**.\n\nWarm golden-hour daylight dominates the entire scene. The panorama remains bright; no night lighting or dusk conditions are allowed. Long shadows are present and consistent with sun position.\n\nAIR / DEPTH (CLEAN + STABLE):\nMaintain clear air and high visibility across the entire frame (no atmospheric veil/blanket; no milky diffusion layer).\nDepth is conveyed only via subtle distance desaturation + contrast rolloff with depth (foreground → background); the horizon remains legible and edges stay crisp.\nDistance rolloff may become slightly stronger toward the far-right tiles, but must never become a uniform layer that hides the horizon.\n\n**Framing discipline:** do not introduce excess sky to fit focal elements or mood. If dominant elements must fit, prefer **cropping** over vertical reframing. Avoid near-foreground dominance that implies a push-in; prefer midground stacking, occlusion, and compressed layering.\n\nDepth is conveyed via subtle distance desaturation/contrast rolloff; edges remain crisp.\n\nColor behavior is **laterally bound to tile position**. Warmth, chromatic saturation, and local contrast increase progressively toward the center of the panorama and decrease progressively afterward. **After the central peak, warmth, saturation, and contrast must not reappear or locally intensify**, even in foreground elements.\n\nThe urban environment is highly realistic and continuous, composed of dense mixed-era architecture in quantity and variation rather than isolated landmarks. Building typologies include modern glass towers of varied heights, dense mid-rise residential blocks, brutalist concrete structures, and historic gothic, neo-gothic, and art-deco commercial buildings. No sci-fi or fantasy elements are permitted.\n\nSurfaces exhibit subtle wear and imperfection: dirt, stains, uneven coloration, and aging materials. Avoid hyper-polished surfaces, artificial cleanliness, or crystalline “AI” artifacts. Natural photographic sharpness is required, with high micro-contrast on building edges, a sharp midground, and a far distance that remains readable with only slight distance rolloff (no veil); plus slight sensor noise (not painterly grain).\n\nVehicles appear at realistic scale and mixed eras, with traffic density varying naturally by tile. The entire panorama must read as **one continuous city captured in a single coherent photographic moment**.\nIconic central urban core at peak vertical density, representing the maximum architectural intensity of the entire panorama. This image defines the architectural DNA, density logic, and lighting peak for all subsequent tiles.\n\nLighting is centered and frontal, producing maximum warm diffusion without harsh contrast.\n\nSun disk (variant): allowed only in the Central Master (and Tile 5). Default OFF unless explicitly enabled; if enabled, fully diffused with no hard edge and may be partially cropped.",
    tile1:
      "REFERENCE IMAGES PROVIDED (ONLY these; no extras):\n- Reference R1 (REQUIRED): Tile 1 R1 composition map — `{R1-tile1}`\n- Reference A (REQUIRED): Tile 5 ruler image — `{tile5}`\n- Reference B (OPTIONAL seam anchor): Tile 2 LEFT EDGE crop (when available) — `{bridgeComp}`\n\nREFERENCE USE POLICY (STRICT):\n- Reference R1 is PRIMARY layout authority (horizon height, sky budget, envelope slope, reading orientation, seam zones, anchor zone).\n- Reference A (Tile 5 ruler) is SECONDARY and controls framing/scale physics ONLY. Do NOT import Tile 5 content identity.\n- Reference B (Tile 2 left-edge) is seam continuity ONLY for Tile 1 RIGHT edge. Not a layout blueprint.\nREFERENCES (ORDERED):\n- R1 Tile 1 composition map (PRIMARY layout authority).\n- Tile 5 ruler image (SECONDARY; framing/scale physics only).\n- Optional: Tile 2 LEFT EDGE crop (right-edge seam continuity only).\n\nGenerate: photorealistic aerial panorama tile (Tile 1 of 9 — NATURE AS DOMINANT CHAOS / COASTLINE EXTREME). Portrait 1024×1536. Ultra-detailed realism.\nNON-MIRRORED OUTPUT: do NOT flip horizontally.\n\nCAMERA LOCK: fixed elevated diagonal-oblique aerial view (not top-down), rectilinear optics, strong telephoto-like depth compression, narrow FOV; two-point perspective implied along horizon; verticals straight (no keystone). Do NOT zoom / change altitude / change pitch / vertically recenter; cropping/clipping allowed.\n\nLIGHTING: clear, crisp daylight. Target key light from FAR RIGHT; cast shadows fall LEFT (best-effort). No visible sun disk.\n\nLAYOUT (match R1 exactly): horizon height + sky budget + envelope slope + reading orientation + seam zones + anchor zone. Keep seam zones quiet and stitch-friendly; keep the identity cluster inside the anchor zone.\n\nTILE 1 IDENTITY (“/” NOT “V”): RIGHT side is dominant cliff/hillside landmass rising to the RIGHT. LEFT side is open sea/inlet negative space. Avoid symmetric V-shaped valley/canyon; no centered river-valley “V”.\n\nROAD STACK (intricated; blended into terrain, not highway porn):\nShow 2–3 distinct roadway traces stacked across the coastal hillside:\n- lower coastline road carved into rock (tunnels + retaining walls + short viaducts)\n- mid-slope contour road with switchbacks, partially occluded by trees/rock\n- upper expressway fragment/viaduct span (at least 1 bridge + 2 tunnel portals), not edge-to-edge clean\nRoads must interweave and cross via short viaducts; avoid one single clean highway ribbon. Roads must be partially occluded; no single roadway occupies the bottom third.\n\nTUNNELS (make it real): 2–4 tunnel mouths visible, staggered at different heights; include cut-and-cover segments and rockfall netting/retaining.\n\nPASSENGER RAIL (occasional, subordinate): one subtle passenger rail cue only (short hillside segment or tunnel mouth + brief viaduct), hugging terrain; not a hero rail corridor.\n\nDAM (occasional, integrated): optional small cliff-integrated dam/reservoir step OR spillway structure embedded into rock (reads as water control, not a big valley dam).\n\nFUNICULAR RAILWAY / AERIAL CABLE CAR (one only): optional hillside funicular track OR teleférico cable car line crossing one slope pocket; realistic scale; subordinate detail.\n\nSETTLEMENTS (more, varied, interconnected): increase hillside settlement pockets (layered midground + background): mix terraced village clusters + hillside houses + a few large mansions/villas. Add interconnection cues: stairways, footpaths, small pedestrian bridges, terraces, retaining walls, switchback alleys. Still non-urban: no grid, no skyline band.\n\nWATER + TERRAIN DRAMA (keep/increase): aggressive cascades/waterfall/stepped flow toward the coast; wet streaks on rock; rock pools. Sea caves/grottoes and cliff cavities encouraged.\n\nSTITCH SAFETY: LEFT seam quiet open water only. RIGHT seam repeatable rock/vegetation + small non-unique buildings; no edge-clipped hero objects; no large linear element touching side edges.\n\nFORBIDDEN: skyline/megacity silhouettes • high-rises • urban grids/major avenues • centered V-valley • pastoral suburbia • beach resort/marina/yachts • readable text/logos • wide-angle/fisheye • tilt-shift • CGI/illustration",
    tile2: "Please do not do anything.",
    tile3:
      "REFERENCE IMAGES PROVIDED (ONLY these; no extras):\n- Reference R1 (REQUIRED): Tile 3 R1 composition map — `{R1-tile3}`\n- Reference A (REQUIRED): Tile 5 ruler image — `{tile5}`\n- Reference B (OPTIONAL seam bridge composite): Tile 2 right crop + transparency + Tile 4 left crop — `{bridgeComp}`\n\nREFERENCE USE POLICY (STRICT):\n- Reference R1 is PRIMARY layout authority: horizon height, sky budget, envelope/pressure read, reading orientation, anchor zone, seam zones.\n- Reference A (Tile 5 ruler) is SECONDARY and controls framing/scale physics ONLY: rectilinear telephoto compression feel, vertical pressure, vanishing-height read, sky-budget discipline.\n  Transfer FORBIDDEN from Reference A: any Tile 5 identity (no core silhouettes, no core axis, no sun disk).\n- Reference B (bridge composite), if provided, is seam conditioning ONLY: edge texture density, silhouette continuity language, distance rolloff language at the left/right edges.\n  Transfer FORBIDDEN from Reference B: copying its center layout; it is not a scene blueprint.\nREFERENCES (ORDERED):\n- R1 Tile 3 composition map (PRIMARY layout authority).\n- Tile 5 ruler image (SECONDARY; framing/scale physics only).\n- Optional: Tile 2–4 bridge composite (edge continuity only).\nGenerate: photorealistic aerial panorama tile (Tile 3 of a 9-tile megacity panorama — TRANSITION ZONE). Portrait 1024×1536. Ultra-detailed realism.\nNON-MIRRORED OUTPUT: do NOT flip horizontally.\nCAMERA LOCK (do not drift):\nFixed elevated diagonal-oblique aerial view (not top-down); rectilinear optics; strong telephoto-like depth compression; narrow-ish FOV; unified camera system across all tiles.\nNo wide-angle distortion; no fisheye; no tilt-shift; no stylized filters; no illustration aesthetics.\nDo NOT zoom / change altitude / change pitch / vertically recenter. Cropping/clipping is allowed and preferred over reframing.\nVISIBILITY (Tile 3 / canonical):\nHigh visibility: NO fog veil, NO milky smog blur, NO whiteout haze blanket.\nDepth perspective allowed only as subtle desaturation + contrast rolloff with distance; edges remain readable.\nLIGHTING / ATMOSPHERE (tile-position accurate):\nGolden-hour warm-up toward the core, but still clear (not a veil).\nKey light from the RIGHT (off-frame); primary cast shadows fall to the LEFT.\nSun disk / visible solar source is NOT allowed.\nLAYOUT LOCK (match R1 exactly):\nMatch R1 horizon height, sky budget, envelope/pressure read, reading orientation, anchor zone, seam blending zones.\nKeep seam zones stitch-friendly and low-uniqueness (repeatable roof-fields / mid-rise texture / generic street grain).\nSCENE INTENT:\nTransitional urban system bridging Tile 1’s nature dominance and Tile 5’s cosmopolitan vertical intensity.\nDense, irregular, lived-in city fabric that integrates nature and human-scale life — urban complexity without monumentality.\nNature survives INSIDE the city rather than outside it.\nCOMPOSITION TENDENCY (subtle, canonical for Tiles 1–4):\nMaintain a weak diagonal bias bottom-right → top-left without forming a dominant axis.\nREQUIRED ELEMENTS (compose as one coherent, layered city):\n- Dense continuous urban fabric, predominantly low- to mid-rise; density through accumulation, heterogeneity, overlap (NOT height).\n- Interwoven green urbanism inside the fabric: trees within blocks, planted medians, weedy vegetation along infrastructure.\n- Mixed residential fabric: mid-rise apartment blocks + smaller houses; heterogeneous ages and styles.\n- Human-scale circulation: pedestrian stairways, footbridges, small overpasses.\n- Neighborhood commerce: market strips, corner shops, small ground-floor retail.\n- Rooftop life: water tanks, laundry lines, small rooftop structures; roof clutter as scale anchors.\n- Pocket parks / courtyards (subtle, secondary).\n- Embedded transit: small subway entrances, short elevated rail segments, non-monumental stations.\n- Canalized stream / river remnant (non-heroic):\n  Concrete channel with softened vegetated edges.\n  STITCHING RULE (HARD): it may enter from top/bottom, but must curve, fragment, be occluded, dissolve, or terminate internally.\n  It must NOT run cleanly into the left or right seams; no large linear element touching side edges.\nFRAMING STABILITY (Tile 5 as ruler; treat drift as pitch drift):\nNEVER vertically recenter to “fit” a crest/subject. If something wants to clip, let it clip; keep the same sky budget.\nIf sky feels too open: add roof-field mass, stacked midground slabs, and haze INSIDE the distance volume — do NOT open more sky.\nPrevent push-in reads: reduce single near-foreground dominance; add depth via midground stacking, overlap, occlusion; keep any crest subordinate (no skyline silhouette band).\nFORBIDDEN MOTIFS (must not appear):\n- Iconic skyline silhouettes; landmark towers; heroic vertical forms; distant high-rise skyline band.\n- Large scenic parks or landscaped masterplans; stadiums or civic megastructures.\n- Purely residential suburbia.\n- Purely infrastructural dominance (belongs to Tile 7).\n- Pristine/untouched nature (belongs to Tile 1).\n- Sun disk or visible solar source.\n- Readable text/logos.",
    tile4: "Please do not do anything.",
    tile5:
      "REFERENCE IMAGES PROVIDED (ONLY these; no extras):\n- Reference A (REQUIRED): R1 Tile 5 composition map — `{R1-tile5}`\n- Reference M (RECOMMENDED): Central Master reference — `{master}`\n- Reference B (OPTIONAL seam bridge composite, used ONLY in a seam-lock pass after Tile 4 + Tile 6 exist):\n  Tile 4 right crop + transparency + Tile 6 left crop — `{bridgeComp}`\n\nREFERENCE USE POLICY (STRICT):\n- Reference A (R1) is the PRIMARY layout authority: horizon/sky budget/skyline envelope/anchor zone/seam zones/reading orientation.\n- Reference M (Central Master) is SECONDARY and controls ONLY palette + diffusion + “rig feel” (DO NOT import its exact layout).\n- Reference B (Bridge) is seam conditioning ONLY: left/right edge continuity (silhouette height profile, haze rolloff language, edge texture density).\n- Transfer FORBIDDEN from Reference B: copying neighbor composition into the center, landmark duplication, importing Tile 4/6 content into the anchor zone. Bridge is NOT a scene blueprint.\nREFERENCES (ORDERED):\n- R1 Tile 5 composition map (PRIMARY layout authority): match horizon line height, sky budget line, skyline envelope hump, anchor zone box, edge-safe seam zones, seam blending strips, reading orientation.\n- Central Master (SECONDARY): palette + diffusion + global rig feel only; do not import its layout.\n- Optional bridge composite (ONLY seam-lock pass): edge continuity only; never import neighbor content into center.\n\nGenerate: photorealistic aerial panorama tile (Tile 5 of a 9-tile megacity panorama — ICONIC CORE / RULER). Portrait 1024×1536. Ultra-detailed realism.\nNON-MIRRORED OUTPUT: do NOT flip horizontally.\n\nCAMERA + FOV CLAMP (do not drift):\nFixed elevated diagonal-oblique rooftop/drone viewpoint (not top-down), rectilinear optics, strong telephoto-like depth compression, NARROW field of view.\nCoherent two-point perspective implied along the horizon; verticals remain straight (no keystone).\nDo NOT zoom. Do NOT change altitude. Do NOT change pitch. No vertical recentering; cropping/clipping is allowed.\n\nCOMPOSITION (bind to the R1 map):\n- SKY BUDGET: keep “pure sky” as a disciplined top band (match the map; do NOT open extra sky).\n- SKYLINE ENVELOPE: centered hump/crest peaking near the middle and gently falling toward both sides (match the map).\n- HORIZON LINE: fixed at the map height; do not raise/lower.\n- READING ORIENTATION: dominant read is bottom → top (central pull toward skyline crest).\n- PRIMARY ANCHOR ZONE: highest-density “core” features live inside the anchor zone box; avoid unique hero shapes inside seam blending strips; do not clip major towers at left/right edges.\n\nTILE 5 IDENTITY (PEAK PRESSURE / RULER):\nMaximum vertical pressure for the whole panorama: dense skyline crest near the upper frame boundary, telephoto-compressed stack, amber peak + maximum atmospheric diffusion.\nAvoid postcard symmetry: prefer several comparable peaks (no single hero spire).\n\nCIRCULATION (INTRICATE + EMBEDDED, NON-HERO):\nMultiple intertwined avenues + service spines with frequent merges/splits, partially occluded by blocks.\nAvenues must feel embedded/interlaced into buildings (like a woven fabric), not cleanly carved.\nNO single uninterrupted straight boulevard to the horizon. NO single dominant interchange. NO giant freeway ribbon.\nBreak any long corridor with occlusions, cross-cuts, short overpasses, block interruptions, and lateral feeders.\nCenter band must read as busy texture, not a privileged high-contrast spine.\n\nDEPTH / LAYERING (keep push-in out):\nForeground: present but minor — rooftops, street hints, small vehicles; no huge near-field roadway filling the bottom.\nMidground: the texture engine — stacked blocks, mixed corridors, partial viaduct pieces, short bridges/overpasses (not edge-to-edge).\nBackground: compressed skyline mass dissolving slightly with distance; haze increases with distance only (preserve the telephoto stack).\n\nARCHITECTURE DIVERSITY (FORCED HETEROGENEITY — avoid repetition):\nStrong mix of districts/eras in one tile. Do NOT allow large contiguous areas of the same facade grid.\nEnsure at least 6–8 distinct typology/facade languages visible at once, spread across the frame (not all in one spot):\n1) modern glass/steel towers with varied crowns/setbacks (not uniform curtain walls)\n2) dense mid-rise residential with balconies (multiple balcony rhythms)\n3) brutalist/service slabs (vents, buttresses, catwalks)\n4) older brick/stone commercial blocks (cornices, subtle art-deco / neo-gothic hints)\n5) postwar concrete offices (horizontal bands)\n6) mixed-use podiums + stepped terraces (irregular rooflines)\n7) small embedded utility/service inserts (substations/utility yards), subtle and non-landmark\n8) scattered vernacular/patchwork infill (stucco/painted concrete/metal roofs)\nQuadrant rule: each quadrant of the frame should show at least 2 different typologies (architectural relatives, not twins).\n\nELEMENT DIVERSITY (DISTRIBUTED, NOT LANDMARKED):\nIncrease rooftop clutter variety: tanks, HVAC farms, solar, antennas, billboards, water towers, vents, catwalks, laundry, skylights.\nAdd layered transport cues without making them hero objects:\n- rail presence (surface/trench) AND one short elevated metro/tram segment (not clean edge-to-edge)\n- embedded station/stop hint (canopies/vents/stair cores), integrated into blocks (not centered)\n\nLIGHTING / COLOR:\nTile 5 amber peak + maximum diffusion. Centered / frontal warm golden-hour illumination (no strong left/right key).\nDefault: NO visible sun disk.\n\nSTITCH / SEAM SAFETY:\nLeft/right seam blending strips: low-uniqueness repeatable texture only (roof-fields, mid-rise repetition, haze).\nNo major corridor exiting cleanly at side edges; no clipped landmark towers at edges; no edge-to-edge bridge/highway spans.\n\nNEGATIVE / AVOID:\nwide-angle • fisheye • barrel distortion • tilt-shift • miniature look • CGI • illustration • sterile uniform tower field • single hero boulevard • single dominant interchange • perfect symmetry • edge-clipped megastructure • heavy industry • industrial decay • rural/nature dominance • readable text/logos\n\nCALIBRATION KNOBS (edit these first if needed):\n- If too open: add skyline mass + midground stacking + distance haze (not more sky).\n- If too zoomed/push-in: reduce near-field dominance; increase midground overlap and background compression.\n- If corridors become too clean: increase occlusions and cross-cuts; break ribbons into segments; add lateral feeders.",
    tile6: "Please do not do anything.",
    tile7:
      "REFERENCE IMAGES PROVIDED (ONLY these; no extras):\n- Reference R1 (REQUIRED): Tile 7 composition map — `{R1-tile7}`\n- Reference A (REQUIRED): Tile 5 ruler image — `{tile5}`\n> - Reference B (OPTIONAL seam bridge composite): Tile 6 right crop + transparency + Tile 8 left crop — `{bridgeComp}`\n\nREFERENCE USE POLICY (STRICT):\n- R1 is PRIMARY layout authority (horizon height, sky budget, envelope, reading orientation, seam/anchor zones).\n- Tile 5 ruler controls framing/scale physics ONLY (telephoto compression, vertical pressure, vanishing-height read). Do NOT import Tile 5 content identity.\n- Seam anchors (B/C) are edge continuity ONLY (edge texture density / silhouette continuity language). Not layout blueprints.\nREFERENCES (ORDERED):\n- R1 Tile 7 composition map (PRIMARY layout authority).\n- Tile 5 ruler image (SECONDARY; framing/scale physics only).\n- Optional: Tile 6 right-edge crop (left seam continuity language only).\n- Optional: Tile 8 left-edge crop (right seam continuity language only).\n\nGenerate: photorealistic aerial panorama tile (Tile 7 of 9 — LOGISTICS TRANSITION + EMBEDDED URBAN AIRPORT). Portrait 1024×1536. Ultra-detailed realism.\nNON-MIRRORED OUTPUT: do NOT flip horizontally.\n\nCAMERA LOCK:\nFixed elevated diagonal-oblique aerial view (not top-down), rectilinear optics, telephoto-like compression, narrow FOV.\nTwo-point perspective; verticals straight (no keystone).\nDo NOT change pitch. Do NOT vertically recenter; cropping/clipping allowed.\n\nREFRAME WIDER (ANTI-ZOOM, HARD):\nPull the camera back and slightly higher so the scene reads more distant and wide.\nKeep the SAME horizon line height and SAME global vanishing point/perspective (match R1 + ruler).\nShow MORE surrounding city context; all elements appear smaller in the frame.\nThe airport deck must occupy a smaller fraction of the image (far-midground), not dominate the midground.\nInclude more foreground roof-fields/roads and more adjacent districts around the airport (no tight crop).\n\nVISIBILITY (anti-fog):\nHigh visibility: NO fog veil, NO milky smog blur, NO volumetric whiteout.\nDistance perspective allowed only as subtle desaturation/contrast rolloff; edges remain crisp.\n\nLIGHTING (Tiles 6–9):\nKey light from LEFT (off-frame); shadows fall to RIGHT. No visible sun disk.\n\nLAYOUT LOCK (match R1 exactly):\nMatch R1 horizon height, sky budget, envelope, reading orientation, anchor zone, seam blending strips.\nKeep seam blending strips low-uniqueness texture only; no airport edges/runway ends touching side edges.\n\nTILE 7 IDENTITY:\nLate-stage urban fabric transitioning toward logistics/service dominance.\nHigh density via large footprints + layered infrastructure; low- to mid-rise mass; older/heavier service city.\nNot suburbia. Not full port/refinery dominance.\n\nDIRECTIONAL ENERGY:\nDominant energy bottom-left → top-right via mass orientation + layered circulation (not cinematic tilt).\n\nINFRASTRUCTURE LAYERING (stacked, not push-in):\nLayer roads/ramps/partial interchanges, surface streets + flyovers, short overpasses; occasional tunnel mouths/underpasses.\nWarehouses + service slabs + embedded utilities (pipelines, water backbone, service corridors).\nAvoid a single near-foreground interchange filling the bottom third.\n\nVEHICLES (Tile 7 signature; diversity over volume):\nFollow Core Canonical Vehicles (Tiles 7–9 heavy logistics mix). Emphasize variety over volume.\nInclude some muted orange/brown tarp-covered cargo trucks as diversity accents, plus tankers, semis, rigid multi-axle trucks, occasional road-train multi-trailer trucks. Cars/buses remain minor scale cues.\n\nAIRPORT (canonical; embedded, non-hero; stitch-safe; DECK required):\nCreate a FAR-MIDGROUND urban airport tarmac DECK embedded into dense city fabric (Congonhas/LAX-under-runway vibe).\nHARD REQUIREMENTS:\n1) LAYERED DECK (must be elevated):\n   - runway/tarmac is a deck/viaduct on columns/structure (NOT ground-level).\n   - underside beams/columns visible; deck shadow falls onto roads/city beneath.\n2) VANISHING-POINT BLEND:\n   - tarmac is a trapezoid whose long edges converge to the SAME global vanishing point as roads/roof-fields.\n   - no horizon-parallel “flat bar” runway.\n3) UNDER-TARMAC ROAD NETWORK:\n   - ≥2–3 visible underpasses/tunnel mouths where avenues pass UNDER the deck and re-emerge.\n4) SEAM SAFETY:\n   - deck/runway does NOT touch side edges; stays well inside anchor zone; never enters seam blending strips.\n5) ANTI-ZOOM:\n   - do NOT zoom in to make airport readable. If runway tries to dominate, make it smaller/farther.\n\nAIRPORT LIFE + AIRCRAFT RANDOMIZATION (no repetition):\nAdd realistic airport activity at correct scale:\n- 3–7 aircraft total, mixed positions (some parked at gates, one taxiing/holding).\n- jet bridges visible for at least 1–3 parked aircraft.\n- small control/observation tower (non-hero).\n- small ground support vehicles: baggage carts, belt loaders, fuel truck, pushback tug, service vans.\nAircraft variety rules (HARD):\n- do NOT repeat the same aircraft model; mix different silhouettes/sizes (narrow-body, regional jet, turboprop; optional one wide-body at most).\n- vary liveries using FAKE/ARTISTIC branding (abstract stripes/blocks/gradients/symbols); NO readable airline names/logos/text.\n\nFORBIDDEN:\nclose-up framing • runway filling the frame • airport as giant empty field • hero terminal showcase\ntriptych/borders/seams • readable airline names/logos/text\nwide-angle/fisheye/tilt-shift • CGI/illustration • suburbia/parks\nfull ports/refineries/container megayards as the main subject",
    tile8: "Please do not do anything.",
    tile9:
      "REFERENCE IMAGES PROVIDED (ONLY these; no extras):\n- Reference R1 (REQUIRED): Tile 9 R1 composition map — `{R1-tile9}`\n- Reference A (REQUIRED): Tile 5 ruler image — `{tile5}`\n- Reference B (OPTIONAL seam anchor): Tile 8 RIGHT EDGE crop (when available) — `{bridgeComp}`\n\nREFERENCE USE POLICY (STRICT):\n- Reference R1 is PRIMARY layout authority: horizon line, sky budget line, skyline envelope slope, reading orientation, seam zones, anchor zone.\n- Reference A (Tile 5 ruler) is SECONDARY and controls framing/scale physics ONLY (telephoto compression, vertical pressure, vanishing-height read). DO NOT import Tile 5 content identity.\n- Reference B (Tile 8 right-edge) is seam continuity ONLY (edge texture density / silhouette continuity language). Not a layout blueprint.\n\nPRECEDENCE:\n- R1 controls layout.\n- Ruler controls framing/scale physics.\n- Seam anchor controls only edge continuity language.\nREFERENCES (ORDERED):\n- R1 Tile 9 composition map: PRIMARY layout authority (horizon line, sky budget line, skyline envelope slope, reading orientation, seam zones, anchor zone).\n- Tile 5 ruler image: SECONDARY, framing/scale physics ONLY (telephoto compression, vertical pressure, vanishing-height read). DO NOT import Tile 5 content identity.\n- Optional seam anchor: Tile 8 RIGHT EDGE crop (edge continuity only; not a layout blueprint).\n\nGenerate: photorealistic aerial panorama tile (Tile 9 of 9), portrait 1024×1536, ultra-detailed realism.\nNON-MIRRORED OUTPUT: do NOT flip horizontally.\n\nCAMERA LOCK:\nFixed elevated diagonal-oblique aerial view (not top-down), rectilinear optics, strong telephoto-like depth compression, narrow FOV.\nTwo-point perspective implied along horizon; verticals straight (no keystone).\nDo NOT zoom. Do NOT change altitude. Do NOT change pitch. No vertical recentering; cropping/clipping allowed.\n\nLAYOUT (match the R1 map exactly):\n- SKY BUDGET + HORIZON LINE: fixed to the map; do not raise/lower.\n- READING ORIENTATION: strong diagonal bottom-left → top-right.\n- SKYLINE ENVELOPE (Tile 9 signature): higher on LEFT, descending toward RIGHT (per map).\n- SEAM BLENDING STRIPS (left/right): low-uniqueness repeatable industrial texture only; no hero objects touching seams; no clipped signature structures at edges.\n\nHARBOR / SHORELINE GEOMETRY (wedge):\n- The engineered shoreline must form a dominant diagonal land wedge that rises bottom-right → mid-right/top-right (↗).\n- Foreground + right side are dominated by PORT LANDMASS: container yard grid, quays, cranes, warehouses, service roads.\n- The navigable channel hugs the RIGHT edge and recedes into distance; avoid a wide centered river composition.\n- Use hard man-made edges: straight seawalls, angular quays, breakwaters, piers; no natural beach/cove shapes.\n- Add at least 2–4 quay fingers / dock basins / pier projections to sell “port geometry” (not just a shoreline line).\n\nINDUSTRIAL-ONLY IDENTITY (stop Tile 5 bleed):\n- This is NOT a CBD. No corporate downtown skyline.\n- Tall vertical elements must be INDUSTRIAL tall only: smokestacks, flare stacks, distillation columns, cranes, silos, gantries, cooling towers (utilitarian).\n- The built fabric is heavy infrastructure + service blocks: pipe forests, conveyors, tank farms, substations, warehouses, railyards, container stacks, truck staging, utility corridors.\n- Any distant “city” presence must read as low- to mid-rise utilitarian mass (service housing/warehouses), not prestige towers.\n\nPORT + SHIPPING (scale anchors):\n- Include at least one utilitarian cargo ship/tanker at correct scale near lower-right (not a hero centerpiece).\n- Include working port machinery: container cranes, mooring zones, ECH handlers, stacked containers, rail spurs into the port.\n\nLIGHTING / AIR / DEPTH (keep it “tasty”, not blurry):\n- No sun disk (sun prohibited).\n- Key light from LEFT; cast shadows fall to RIGHT (per canon). Wind pushes smoke/plumes to the RIGHT.\n- Keep visibility high: NO atmospheric veil/blanket, NO milky diffusion blur. (Depth allowed only as subtle distance desaturation + contrast rolloff; edges remain crisp and the horizon stays legible.)\n- Palette: cool-neutral desaturated polluted steel + dirty beige/soot-gray particulate; avoid cyan/blue cast drift; no warmth return as a global grade.\n\nSTITCH SAFETY:\n- Edges (especially left seam toward Tile 8) must stay repeatable: container grids, roof-fields, pipe repetition, service yards.\n- No major corridor exiting cleanly at side edges; no unique landmark crane/tower clipped at edges.\n\nNEGATIVE / AVOID (hard bans):\ndowntown skyline, CBD, corporate office towers, prestige skyscrapers, iconic spire, glass supertalls, postcard skyline,\nresidential neighborhood, parks, nature dominance,\nwide-angle, fisheye, tilt-shift, CGI look,\natmospheric veil, heavy distance blur, milky whiteout, volumetric diffusion blanket,\nvisible sun disk,\nreadable text/logos.",
    bridge:
      "## Create Bridge Image from Two Adjacent Tiles\n\n**References Provided (ONLY these; no extras):**\n- **Left Tile**: `{left-tile.png}`\n- **Right Tile**: `{right-tile.png}`\n\n### Instructions:\n1. **Left Crop**: Take the **right crop (341px)** from the **left tile**.\n2. **Center Transparency**: Create a **transparent center zone (342px)** between the left and right crops. The transparency zone should be **fully transparent** (alpha = 0).\n3. **Right Crop**: Take the **left crop (341px)** from the **right tile**.\n\n### Output Image:\n- The final **bridge reference image** should be **1024×1536 pixels** in dimensions (same as a standard tile).\n- The **center zone** must be **completely transparent**, creating a **clear boundary** between the left and right crops.\n- The **left crop of the left tile** (341px) should be placed on the left.\n- The **right crop of the right tile** (341px) should be placed on the right.\n- **No blending or merging** should occur between the tiles; the crops must remain **distinct and crisp**.\n\n**Goal**: The resulting image should consist of the **left tile’s right crop** (341px), a **transparent center zone** (342px), and the **right tile’s left crop** (341px). This serves as a **bridge reference** for tertiary tile generation, ensuring that the tiles align correctly without visual seams or blending.\n\n**Do not add any other content** except the crops and transparency as described. The final image must strictly adhere to the **hard edge crop + transparent middle** approach.",
  };

  const getFilename = (interfix: string) => {
    const filename = [
      generationPrefix,
      "-",
      fileIndex,
      "-",
      interfix,
      imageSuffix,
    ].join("");
    fileIndex++;
    return filename;
  };

  const saveAs = (filename: string) =>
    [absolutePathPrefix, generatedFolder, filename].join("/");

  const uploadR1 = (tile: keyof typeof R1) =>
    [absolutePathPrefix, refsR1Folder, R1[tile] + imageSuffix].join("/");

  const jobs: Job[] = [];

  for (let pass = 0; pass < passes; pass++) {
    // for getFilename order matters for the mutable index
    const masterFile = getFilename("master");
    const tile1File = getFilename("tile1");
    const tile3File = getFilename("tile3");
    const tile5File = getFilename("tile5");
    const tile7File = getFilename("tile7");
    const tile9File = getFilename("tile9");

    const bridge2File = getFilename("bridge2");
    const bridge4File = getFilename("bridge4");
    const bridge6File = getFilename("bridge6");
    const bridge8File = getFilename("bridge8");

    /*
    ### All Possible Upload References Summary:
    * **Master Composition Reference**: e.g., `tile7-r1.png`, `tile3-r1.png`
    * **Tile Ruler Reference**: e.g., `tile5ruler.png`, `tile8ruler.png`
    * **Seam Bridges**: e.g., `tile6-8-bridge.png`, `tile2-4-bridge.png`
    * **Tile-Specific Seam Anchors**: e.g., `tile6-right-crop.png`, `tile8-left-crop.png`
    * **Tile Composition Map**: e.g., `tile3-composition-map.png`, `tile7-composition-map.png`
    * **Tile Edge Cues**: e.g., `tile3-left-edge-mask.png`, `tile5-right-edge-cue.png`
    */

    // Master
    const master = {
      ...base,
      name: "master",
      active: false,
      prompt: prompts.master,
      saveAs: saveAs(masterFile),
    };

    // Tiles

    const tile5 = {
      ...base,
      name: "Tile 5",
      prompt: prompts.tile5
        .replace("{R1-tile5}", R1.tile5 + imageSuffix)
        // .replace("{master}", masterFile)
        .replace("{master}", notProvided)
        .replace("{bridgeComp}", notProvided),
      saveAs: saveAs(tile5File),
      uploads: [
        uploadR1("tile5"),
        // master.saveAs
      ],
    };

    const tile1 = {
      ...base,
      name: "Tile 1",
      active: false,
      prompt: prompts.tile1
        .replace("{R1-tile1}", R1.tile1 + imageSuffix)
        .replace("{tile5}", tile5File)
        .replace("{bridgeComp}", notProvided),
      saveAs: saveAs(tile1File),
      uploads: [uploadR1("tile1"), tile5.saveAs],
    };

    const tile3 = {
      ...base,
      name: "Tile 3",
      prompt: prompts.tile3
        .replace("{R1-tile3}", R1.tile3 + imageSuffix)
        .replace("{tile5}", tile5File)
        .replace("{bridgeComp}", notProvided),
      saveAs: saveAs(tile3File),
      uploads: [uploadR1("tile3"), tile5.saveAs],
    };

    const tile7 = {
      ...base,
      name: "Tile 7",
      active: false,
      prompt: prompts.tile7
        .replace("{R1-tile7}", R1.tile7 + imageSuffix)
        .replace("{tile5}", tile5File)
        .replace("{bridgeComp}", notProvided),
      saveAs: saveAs(tile7File),
      uploads: [uploadR1("tile7"), tile5.saveAs],
    };

    const tile9 = {
      ...base,
      name: "Tile 9",
      active: false,
      prompt: prompts.tile9
        .replace("{R1-tile9}", R1.tile9 + imageSuffix)
        .replace("{tile5}", tile5File)
        .replace("{bridgeComp}", notProvided),
      saveAs: saveAs(tile9File),
      uploads: [uploadR1("tile9"), tile5.saveAs],
    };

    // Bridge compositions

    const bridge2 = {
      ...base,
      name: "Bridge 1-3",
      prompt: prompts.bridge
        .replace("{left-tile.png}", tile1File)
        .replace("{right-tile.png}", tile3File),
      saveAs: saveAs(bridge2File),
      uploads: [tile1.saveAs, tile3.saveAs],
    };

    const bridge4 = {
      ...base,
      name: "Bridge 3-5",
      active: false,
      prompt: prompts.bridge
        .replace("{left-tile.png}", tile3File)
        .replace("{right-tile.png}", tile5File),
      saveAs: saveAs(bridge4File),
      uploads: [tile3.saveAs, tile5.saveAs],
    };

    const bridge6 = {
      ...base,
      name: "Bridge 5-7",
      active: false,
      prompt: prompts.bridge
        .replace("{left-tile.png}", tile5File)
        .replace("{right-tile.png}", tile7File),
      saveAs: saveAs(bridge6File),
      uploads: [tile5.saveAs, tile7.saveAs],
    };

    const bridge8 = {
      ...base,
      name: "Bridge 7-9",
      active: false,
      prompt: prompts.bridge
        .replace("{left-tile.png}", tile7File)
        .replace("{right-tile.png}", tile9File),
      saveAs: saveAs(bridge8File),
      uploads: [tile7.saveAs, tile9.saveAs],
    };

    jobs.push(...[master, tile5, tile1, tile3, tile7, tile9, bridge2, bridge4, bridge6, bridge8]);
  }

  return jobs;
};
