import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { reorder, simplifyPrimitive, textureCompress, weldPrimitive } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'

const characterNames = new Set(['Ryu', 'Varis', 'Felipe'])

export async function optimizeTavern(source: Uint8Array) {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready])

  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.decoder': MeshoptDecoder,
    'meshopt.encoder': MeshoptEncoder,
  })
  const document = await io.readBinary(source)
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
    textureCompress({ encoder: sharp, targetFormat: 'webp', lossless: true }),
  )
  document.createExtension(EXTMeshoptCompression).setRequired(true)
  return io.writeBinary(document)
}
