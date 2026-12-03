import { readFile, stat, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { promisify } from 'node:util'
import { brotliCompress, constants } from 'node:zlib'
import type { Connect, Plugin, ResolvedConfig } from 'vite'
import { optimizeTavern } from './optimizeTavern.ts'

const asset = 'models/interior/projeto taverna.glb'
const compress = promisify(brotliCompress)

function compressModel(data: Buffer) {
  return compress(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } })
}

function servesBrotli(header: string | undefined) {
  return header?.split(',').some((item) => {
    const [name, ...parameters] = item.toLowerCase().split(';')
    return name.trim() === 'br' && !parameters.some((value) => /^\s*q\s*=\s*0(?:\.0*)?\s*$/.test(value))
  })
}

function serveModel(path: string, precompressed: boolean): Connect.NextHandleFunction {
  let cached: { etag: string; body: Promise<Buffer> } | undefined

  return async (request, response, next) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return next()
    try {
      const pathname = new URL(request.url ?? '/', 'http://localhost').pathname
      if (decodeURIComponent(pathname) !== '/' + asset) return next()

      response.appendHeader('Vary', 'Accept-Encoding')
      if (!servesBrotli(request.headers['accept-encoding']) || request.headers.range) return next()

      const { mtimeMs, size } = await stat(path)
      const etag = `W/"${size.toString(16)}-${mtimeMs.toString(16)}-br"`
      if (cached?.etag !== etag) {
        const body = precompressed ? readFile(path + '.br') : readFile(path).then(compressModel)
        cached = { etag, body }
        void body.catch(() => {
          if (cached?.body === body) cached = undefined
        })
      }
      const body = await cached.body
      response.setHeader('Cache-Control', 'no-cache')
      response.setHeader('ETag', etag)
      if (request.headers['if-none-match']?.split(',').some((value) => value.trim() === etag || value.trim() === '*')) {
        response.statusCode = 304
        response.end()
        return
      }
      response.setHeader('Content-Type', 'model/gltf-binary')
      response.setHeader('Content-Encoding', 'br')
      response.setHeader('Content-Length', body.length)
      response.end(request.method === 'HEAD' ? undefined : body)
    } catch {
      next()
    }
  }
}

export function tavernCompression(): Plugin {
  let config: ResolvedConfig

  return {
    name: 'tavern-compression',
    configResolved(resolved) { config = resolved },
    configureServer(server) {
      if (config.publicDir) server.middlewares.use(serveModel(resolve(config.publicDir, asset), false))
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveModel(resolve(config.root, config.build.outDir, asset), true))
    },
    async closeBundle() {
      if (config.command !== 'build') return
      const path = resolve(config.root, config.build.outDir, asset)
      const source = await readFile(path)
      const optimized = await optimizeTavern(source)
      const brotli = await compressModel(Buffer.from(optimized.buffer, optimized.byteOffset, optimized.byteLength))
      await Promise.all([writeFile(path, optimized), writeFile(path + '.br', brotli)])
      config.logger.info(
        `Tavern GLB: ${(source.length / 1e6).toFixed(2)} MB → ${(optimized.length / 1e6).toFixed(2)} MB (${(brotli.length / 1e6).toFixed(2)} MB Brotli)`,
      )
    },
  }
}
