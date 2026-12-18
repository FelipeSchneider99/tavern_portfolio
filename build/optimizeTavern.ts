import { readFile } from 'node:fs/promises'
import { NodeIO, PropertyType } from '@gltf-transform/core'
import type { Mesh, Node, Texture } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { dedup, getBounds, prune, reorder, simplifyPrimitive, textureCompress, weldPrimitive } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'

const characterNames = new Set(['Ryu', 'Varis', 'Felipe'])
const floorboards = new URL('./textures/floorboards.webp', import.meta.url)
const doorMaterialName = 'Material.007'
const largeAtlases = /^(Quadro|Mesas|pergaminhos)$/
const architectureTextures = /^(Weathered Medieval Tavern Floorboards|Parede|Telhado|Hand-Painted (Fantasy Crate|Cobblestone Wall) Texture)$/i
const ryuTextures = /^(body|textura_ryu|Roupa|Hair|Ear Fur|Beard)(?:\.\d{3})?$/
const fallbackTextures = new Map([
  ['Floor', floorboards],
  ['Material.010', new URL('./textures/plaster.webp', import.meta.url)],
  ['Material.006', new URL('./textures/crate.webp', import.meta.url)],
  ['Material.004', new URL('./textures/stone.webp', import.meta.url)],
  [doorMaterialName, floorboards],
])

function selectVarisRig(nodes: Node[]) {
  // This export includes the posed rig alongside the older, baked Varis.
  const rig = nodes.find((node) => node.getName() === 'rig.001' &&
    node.listChildren().some((child) => child.getName() === 'Cube.106' && child.getSkin()))
  if (!rig) return false

  const previousVaris = nodes.find((node) => node.getName() === 'Varis' && node.getMesh() && !node.getSkin())
  previousVaris?.dispose()
  rig.setName('Varis')

  // Some unskinned strands were exported far from the character. Exclude them
  // from the web asset so they cannot inflate collision or interaction bounds.
  const origin = rig.getWorldTranslation()
  rig.traverse((node) => {
    if (node.getSkin() || node.listChildren().length ||
      !node.getMesh()?.listPrimitives().every((primitive) => primitive.getMaterial()?.getName() === 'Cabelo.002')) return
    const { min, max } = getBounds(node)
    if (min.some((edge, axis) => edge > origin[axis] + 20 || max[axis] < origin[axis] - 20)) node.dispose()
  })

  return true
}

export async function optimizeTavern(source: Uint8Array) {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready])

  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.decoder': MeshoptDecoder,
    'meshopt.encoder': MeshoptEncoder,
  })
  const document = await io.readBinary(source)
  const nodes = document.getRoot().listNodes()
  if (!nodes.some((node) => node.getName() === 'Ryu')) {
    const ryu = nodes.find((node) => node.getName() === 'corpo' &&
      node.getMesh()?.listPrimitives().some((primitive) => primitive.getMaterial()?.getName() === 'Corpo.001') &&
      node.getMesh()?.listPrimitives().some((primitive) => primitive.getMaterial()?.getName() === 'Eyes.001'))
    ryu?.setName('Ryu')
  }
  if (selectVarisRig(nodes)) {
    await document.transform(prune({
      propertyTypes: [
        PropertyType.MESH, PropertyType.PRIMITIVE, PropertyType.PRIMITIVE_TARGET,
        PropertyType.ACCESSOR, PropertyType.MATERIAL, PropertyType.TEXTURE,
      ],
      keepAttributes: true,
      keepIndices: true,
    }))
  }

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
  // Include the rig's individual hair meshes. The density cutoff leaves body,
  // clothing and the environment at their original precision.
  const detailedMeshes = new Set<Mesh>()
  for (const character of document.getRoot().listNodes()) {
    if (!characterNames.has(character.getName())) continue
    character.traverse((node) => {
      const mesh = node.getMesh()
      if (!mesh || detailedMeshes.has(mesh)) return
      detailedMeshes.add(mesh)
      for (const primitive of mesh.listPrimitives()) {
        const indices = primitive.getIndices()
        if (primitive.getMode() !== 4 || !indices || indices.getCount() <= 24_000) continue
        weldPrimitive(primitive)
        simplifyPrimitive(primitive, {
          simplifier: MeshoptSimplifier,
          ratio: character.getName() === 'Felipe' ? 0.08 : 0.12,
          error: 0.002,
          lockBorder: true,
        })
      }
    })
  }

  await document.transform(
    reorder({ encoder: MeshoptEncoder, target: 'performance' }),
    dedup({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.MESH] }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 90, resize: [1536, 1536], pattern: largeAtlases }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 92, pattern: architectureTextures }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 94, pattern: ryuTextures }),
  )
  document.createExtension(EXTMeshoptCompression).setRequired(true)
  return io.writeBinary(document)
}
