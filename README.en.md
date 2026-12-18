# Medieval Tavern Portfolio

[Versão em português](README.md)

A first-person 3D portfolio set in a medieval tavern. Open the door, explore the hall, and follow the sound of Ryu's ocarina.

![Pixelated tavern interior with Ryu beside the fireplace, candlelit tables, and the quest board in the background](docs/images/tavern-interior.webp)

The project is in development. The experience starts at eye level outside the tavern. The camera follows the stone path, waits for the tavern door to open, and hands control to the player inside. The interface and dialogue are in Brazilian Portuguese.

[Inside the tavern](#inside-the-tavern) · [Run locally](#run-locally) · [Controls](#controls) · [Test on another computer](#test-on-another-computer) · [Update the scene](#update-the-scene)

## Inside the tavern

- Talk to Felipe, the owner, about the tavern, his adventures, work experience, studies, and plans. Felipe, Varis, and Ryu each remember the topics you've explored in this browser. Grayed-out options remain selectable.
- Aim at Tofu, Gatao, or Shoyu and press **E**. Tofu has a short, high-pitched meow, Gatao has a longer, deeper meow, and Shoyu purrs. All three show pixelated thought bubbles. The 8-bit sounds follow the master volume.
- Open one of the four parchments on the quest board. The page unfolds with a paper rustle and opens blank, ready for project content.
- Follow the uphill path to the tavern, with the village below and an aurora overhead. Explore the hall with textured tables, candles, and a fireplace with 3D flames, glowing embers, sparks, and flickering light.

## Run locally

You'll need **Node.js 24** (26 also works), npm, and a desktop browser with **WebGL 2**. Use Blender to edit or export the scene.

From the repository folder, run these commands in PowerShell.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the address shown in the terminal, usually `http://localhost:5173/`. On macOS, Linux, or Windows Command Prompt, use `npm` in place of `npm.cmd`.

The repository includes the GLB model and both audio tracks. Once the scene loads, click **Entrar na taverna** (Enter the tavern).

## Controls

| Input | Action |
| --- | --- |
| **W A S D** | Walk |
| **Left Shift** + movement | Sprint at 2× walking speed while holding the key |
| **Mouse** or **← →** | Look around. The camera follows mouse movement without dragging. |
| **E** | Interact with the NPC, cat, or parchment in your sights, or close the open door. The door can be closed once per visit. |
| **W** or **S**, then **E** or **Enter** | Select and confirm a dialogue option |
| **Double arrow in the dialogue box** | Toggle the text speed between 1× and 2× |
| **Esc** | Pause or resume exploration, go back from a submenu, return to the first dialogue menu, close the conversation, or close a parchment. |

The original score, **Luz de Brasa**, starts as you enter the tavern. The accompaniment plays in the background and the ocarina becomes more prominent as you approach Ryu.
Open **Esc → Áudio** to adjust master and music volume. The browser remembers your settings. Ryu lowers his ocarina at the start of a conversation, gestures while his lines appear, waits for an answer, and resumes playing when the dialogue ends.

## Test on another computer

Build and serve the production version on your local network to test performance.

```powershell
npm.cmd run build
npm.cmd run preview -- --host 0.0.0.0 --port 4173
```

On the other computer, connect to the same network and open the **Network** address shown by Vite. For a fair comparison, use the same window resolution and browser if possible. Compare load time separately from how smoothly you can walk around the hall and start a conversation with Ryu.

To test directly on the other computer, download or clone the repository there, run `npm.cmd ci`, and use the same build and preview commands. Publish the contents of `dist/` to a static host when you're ready to deploy.

## Update the scene

1. In Blender, work in meters and keep the entrance aligned. Use glTF-compatible materials, such as Principled BSDF with image textures. Bake any procedural materials you need to preserve.
2. Choose **File → Export → glTF 2.0**, select **glTF Binary (.glb)**, and keep **+Y Up** enabled. Use **Materials → Export** to include materials and **Selected Objects** when exporting a subset.
3. Replace `public/models/interior/projeto taverna.glb` with the new export, keeping the file name, and reload the page.
4. Test the door, stairs, window fit, and interaction targets. If the entrance or windows change, update [the model configuration](src/data/tavernModel.ts).

<details>
<summary>Export conventions for the scene and interactive objects</summary>

- The scene rotates the GLB 180° and aligns the doorway with the center of the floor. In Three.js the exterior is at `+Z` and the interior at `−Z`. Keep the door leaf separate from the façade. The animation uses the exported leaf and derives the hinge from the mesh bounds.
- Static collisions use the GLB meshes. The player can climb steps up to 23 cm high. Window panes have their own colliders, and the door collider follows its swing. The scene omits the reference `Plane` because the model already has a floor.
- Keep the names `Ryu`, `Varis`, and `Felipe` when moving characters in Blender. Their collision capsules follow the exported meshes.
- Ryu's rig has five animation clips: `Ryu_Play_Ocarina`, `Ryu_Stop_Playing`, `Ryu_Dialogue_Idle`, `Ryu_Dialogue_Talk`, and `Ryu_Resume_Playing`. Export the skeletal animations and shape keys with the GLB to preserve the interactions.
- To export a character in a static pose, select the desired frame and turn off **Use Rest Position Armature** in the glTF exporter's armature options.
- Keep the names `Tofu`, `Gatao`, and `Shoyu`. Export each parchment as a separate object with the `Cartazes` material so the game can identify it as interactive.
- Group candle bodies in `candles` and enable **Full Collection Hierarchy** when exporting. The site places a flame and light above each mesh. With a flat export it recognizes slim blocks about 4 × 16 × 4 cm.
- Prefix new asset paths with `import.meta.env.BASE_URL` so they also work when deployed under a subdirectory.

</details>

## Development

**React, TypeScript, and Vite** power the application. **Three.js, React Three Fiber, and Drei** render the scene, **Rapier** handles collisions, and **GSAP** animates the door and camera.

| Command | Purpose |
| --- | --- |
| `npm.cmd run dev` | Start the development server |
| `npm.cmd run lint` | Check the code with ESLint |
| `npm.cmd run typecheck` | Check TypeScript types |
| `npm.cmd run build` | Check types and generate `dist/` |
| `npm.cmd run preview` | Serve the production build locally |

```text
public/         GLB models, textures, and audio assets
src/app/        Scene and interface composition
src/scenes/     Façade and interior in the same world
src/components/ Camera, environment, objects, and interface
src/systems/    State, animations, interaction, and audio
src/data/       Model configuration, quest board, and dialogue
src/hooks/      Mouse controls and reduced-motion preference
src/types/      Experience types
src/styles/     Interface styling
docs/adr/       Architecture decisions
```

`LANDING → APPROACHING → DOOR_OPENING → ENTERING → EXPLORING ↔ INTERACTING`

The first-person controls take over the same camera after the animated entrance. The scene respects the reduced-motion preference. See the [architecture decision in Portuguese](docs/adr/0001-experiencia-e-camera.md).

<details>
<summary>Rendering and model compression</summary>

- The [pixelated renderer](src/components/environment/PixelatedRenderer.tsx) draws the scene at 30% of the window size and upscales it with nearest-neighbor filtering. An expanded alpha mask outlines silhouettes. The interface stays at full resolution.
- Shadow maps update when the scene loads, while the door moves, and when Ryu changes poses. The interaction system uses hit volumes for NPCs and cats, tests the mesh of each parchment, and checks for obstructions in front of the target.
- The development server caches an optimized model until the GLB changes. Optimization simplifies hair and fur, compresses geometry with Meshopt, and uses WebP for larger environment textures. The board, table, and parchment textures are capped at 1536 px on their longest side. The Blender export lives in `public/` and the optimized model in `dist/`.
- The current model goes from **1.71 million** to **218.1 thousand triangles** in the production build. The build reuses identical meshes, preserves Ryu's animation clips, and the optimized GLB is **9.29 MB**, or **8.28 MB** with Brotli.
- Open **Esc → Vídeo** to choose the active frame rate limit. The active and idle or dialogue pairs are **30/15 (default)**, **60/30**, **120/60**, and **144/60**. The browser remembers your choice. Actual FPS depends on the hardware and display refresh rate.
- The landing and pause screens redraw on demand. Rendering and audio suspend in hidden tabs.
- Vite preview serves the Brotli variant when the browser supports it. Static hosts can serve the optimized GLB directly. To also use the `.glb.br` file, configure the original URL to negotiate the variant with `Content-Encoding: br` and `Vary: Accept-Encoding`.

</details>

## Repository files

The repository includes the GLB export, build-time fallback textures, audio tracks, and `package-lock.json` so you can reproduce the build on another computer. The [`.gitignore`](.gitignore) excludes dependencies, build output, logs, environment files, Blender sources and backups, and the local scripts `Dialogos_NPCs.md` and `felipe_dialogos_taverna.md`.

Keep `.blend` sources, working exports, and private files outside `public/`. Vite copies that folder into the production build.
