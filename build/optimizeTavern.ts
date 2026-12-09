import { readFile } from 'node:fs/promises'
import { NodeIO } from '@gltf-transform/core'
import type { Texture } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { reorder, simplifyPrimitive, textureCompress, weldPrimitive } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'

const characterNames = new Set(['Ryu', 'Varis', 'Felipe'])
const floorboards = new URL('./textures/floorboards.webp', import.meta.url)
const doorMaterialName = 'Material.007'
const largeAtlases = /^(Quadro|Mesas|pergaminhos)$/
const architectureTextures = /^(Weathered Medieval Tavern Floorboards|Parede|Hand-Painted (Fantasy Crate|Cobblestone Wall) Texture)$/
const fallbackTextures = new Map([
  ['Floor', floorboards],
  ['Material.010', new URL('./textures/plaster.webp', import.meta.url)],
  ['Material.006', new URL('./textures/crate.webp', import.meta.url)],
  ['Material.004', new URL('./textures/stone.webp', import.meta.url)],
  [doorMaterialName, floorboards],
])

export async function optimizeTavern(source: Uint8Array) {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready])

  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.decoder': MeshoptDecoder,
    'meshopt.encoder': MeshoptEncoder,
  })
  const document = await io.readBinary(source)
  const loadedTextures = new Map<URL, Texture>()
  for (const material of document.getRoot().listMaterials()) {
    const name = material.getName()
    const path = fallbackTextures.get(name)
    if (!path || material.getBaseColorTexture()) continue

    let texture = loadedTextures.get(path)
    if (!texture) {
      texture = document.createTexture(name)
        .setImage(await readFile(path))
        .setMimeType('image/webp')
      loadedTextures.set(path, texture)
    }
    // A textureless export falls back to fully metallic, which darkens wood and masonry indoors.
    material.setBaseColorTexture(texture).setMetallicFactor(0)
    if (name === doorMaterialName) material.setBaseColorFactor([0.76, 0.68, 0.54, 1])
    material.getBaseColorTextureInfo()?.setMagFilter(9729).setMinFilter(9987)
  }
  const detailedMeshes = new Set(
    document.getRoot().listNodes()
      .filter((node) => characterNames.has(node.getName()))
      .flatMap((node) => {
        const mesh = node.getMesh()
        return mesh ? [mesh] : []
      }),
  )

  // The baked hair and fur account for most triangles. Keep smaller parts and
  // the environment at their original precision, including the stair geometry.
  for (const mesh of detailedMeshes) {
    for (const primitive of mesh.listPrimitives()) {
      const indices = primitive.getIndices()
      if (primitive.getMode() !== 4 || !indices || indices.getCount() <= 30_000) continue
      weldPrimitive(primitive)
      simplifyPrimitive(primitive, {
        simplifier: MeshoptSimplifier,
        ratio: 0.12,
        error: 0.002,
        lockBorder: true,
      })
    }
  }

  await document.transform(
    reorder({ encoder: MeshoptEncoder, target: 'performance' }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 90, resize: [1536, 1536], pattern: largeAtlases }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 92, pattern: architectureTextures }),
  )
  document.createExtension(EXTMeshoptCompression).setRequired(true)
  return io.writeBinary(document)
}
