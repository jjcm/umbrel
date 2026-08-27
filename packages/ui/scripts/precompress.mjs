#!/usr/bin/env node
// Generate .gz and .br siblings for compressible build output so the server
// can serve precompressed responses without paying runtime CPU.
import {promises as fs} from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import {promisify} from 'node:util'

const gzip = promisify(zlib.gzip)
const brotli = promisify(zlib.brotliCompress)

const distDir = process.argv[2] ?? 'dist'
// Only compress text-like formats; skip already-compressed binaries (images, woff2).
const compressibleExtensions = new Set(['.js', '.css', '.html', '.svg', '.json', '.webmanifest', '.txt', '.xml', '.map'])
// Icon library SVGs are fetched on demand and are tiny; compressing thousands of
// them doubles file count for little gain, so leave them out.
const skipDirectories = new Set(['generated-tabler-icons'])
const minimumSize = 1024

async function* walk(dir) {
	for (const entry of await fs.readdir(dir, {withFileTypes: true})) {
		if (entry.isDirectory()) {
			if (skipDirectories.has(entry.name)) continue
			yield* walk(path.join(dir, entry.name))
		} else {
			yield path.join(dir, entry.name)
		}
	}
}

let count = 0
const jobs = []
for await (const file of walk(distDir)) {
	if (!compressibleExtensions.has(path.extname(file))) continue
	jobs.push(
		(async () => {
			const contents = await fs.readFile(file)
			if (contents.length < minimumSize) return
			const [gzipped, brotlied] = await Promise.all([
				gzip(contents, {level: zlib.constants.Z_BEST_COMPRESSION}),
				brotli(contents, {
					params: {
						[zlib.constants.BROTLI_PARAM_QUALITY]: zlib.constants.BROTLI_MAX_QUALITY,
						[zlib.constants.BROTLI_PARAM_SIZE_HINT]: contents.length,
					},
				}),
			])
			// Only keep siblings that actually save bytes.
			const writes = []
			if (gzipped.length < contents.length * 0.9) writes.push(fs.writeFile(`${file}.gz`, gzipped))
			if (brotlied.length < contents.length * 0.9) writes.push(fs.writeFile(`${file}.br`, brotlied))
			await Promise.all(writes)
			if (writes.length > 0) count++
		})(),
	)
}
await Promise.all(jobs)
console.log(`precompress: generated compressed siblings for ${count} files in ${distDir}`)
