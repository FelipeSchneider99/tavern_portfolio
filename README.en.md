# Medieval Tavern Portfolio

[Versão em português](README.md)

A first-person 3D portfolio set in a medieval tavern. Open the door, explore the hall, and follow the sound of Ryu's ocarina.

![Tavern interior with candlelit tables, a bar, and a fireplace rendered in a pixel-art style](docs/images/tavern-interior.webp)

The project is in development. Explore the hall and stairs, check the quest board, and discover Varis and Ryu's stories. Both characters remember which topics you've discussed in the current browser. Felipe is available as a test character. The in-game interface and dialogue are in Brazilian Portuguese.

[Run locally](#run-locally) · [Controls](#controls) · [Test on another computer](#test-on-another-computer) · [Update the scene](#update-the-scene)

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
| **E** | Talk to the character in view when the prompt appears. Opens the quest board if no character is in view. |
| **↑ ↓** and **Enter** or **E** | Select and confirm a dialogue option |
| **Double arrow in the dialogue box** | Toggle the text speed between 1× and 2× |
| **Esc** | Return to the first dialogue menu or close it if you're already there. Opens the pause menu during exploration. |

The original score, **Luz de Brasa**, starts as you enter the tavern. The accompaniment plays in the background and the ocarina becomes more prominent as you approach Ryu.
Open **Esc → Áudio** to adjust master and music volume. The browser remembers your settings. Ryu stops playing while you talk to him.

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
2. Choose **File → Export → glTF 2.0**, select **glTF Binary (.glb)**, and keep **+Y Up** enabled. Use **Selected Objects** when exporting a subset.
3. Replace `public/models/interior/projeto taverna.glb` with the new export, keeping the file name, and reload the page.
4. Test the entrance, stairs, and character interactions. If the doorway changes, update [the entrance dimensions](src/data/tavernModel.ts).

<details>
<summary>Model conventions for the door, stairs, characters, and candles</summary>

- The scene rotates the GLB 180° and aligns the doorway with the center of the floor. In Three.js the exterior is at `+Z` and the interior at `−Z`. To export your own door, keep it separate from the façade and place the mesh origin on the hinge.
- Static collisions use the GLB meshes, including the stairs. The player can climb steps up to 23 cm high. The reference `Plane` is omitted because `Tavern` contains the floor.
- Keep the names `Ryu`, `Varis`, and `Felipe` when moving characters in Blender. Their collision capsules follow the exported meshes.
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

`LANDING → DOOR_OPENING → ENTERING → EXPLORING ↔ INTERACTING`

The first-person controls take over the same camera after the animated entrance. The scene respects the reduced-motion preference. See the [architecture decision in Portuguese](docs/adr/0001-experiencia-e-camera.md).

<details>
<summary>Rendering and model compression</summary>

- The [pixelated renderer](src/components/environment/PixelatedRenderer.tsx) draws the scene at 30% of the window size and upscales it with nearest-neighbor filtering. An expanded alpha mask outlines silhouettes. The interface stays at full resolution.
- Shadow maps update when the scene loads and while the door opens. The interaction system calculates character hit volumes as the GLB loads and checks whether the scene blocks the player's view.
- The development server generates and caches an optimized model until the GLB changes. The file in `public/` remains the original Blender export. Optimization simplifies hair and fur, compresses geometry with Meshopt, and encodes textures as lossless WebP. The build writes the optimized model to `dist/`.
- Open **Esc → Vídeo** to choose the active frame rate limit. The active and idle or dialogue pairs are **30/15 (default)**, **60/30**, **120/60**, and **144/60**. The browser remembers your choice. Actual FPS depends on the hardware and display refresh rate.
- The landing and pause screens redraw on demand. Rendering and audio suspend in hidden tabs.
- Vite preview serves the Brotli variant when the browser supports it. Static hosts can serve the optimized GLB directly. To also use the `.glb.br` file, configure the original URL to negotiate the variant with `Content-Encoding: br` and `Vary: Accept-Encoding`.

</details>

## Repository files

The repository includes the GLB, audio tracks, and `package-lock.json` so you can reproduce the build on another computer. The [`.gitignore`](.gitignore) excludes dependencies, build output, logs, environment files, and local Blender sources and backups.

Keep `.blend` sources, working exports, and private files outside `public/`. Vite copies that folder into the production build.
