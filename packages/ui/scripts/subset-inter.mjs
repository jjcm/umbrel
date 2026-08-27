#!/usr/bin/env node
// Subset the Inter variable fonts into per-script slices so the page only
// downloads the glyphs it actually renders (declared via unicode-range).
import {promises as fs} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import subsetFont from 'subset-font'

const uiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const interDir = path.join(uiRoot, 'node_modules/inter-ui/Inter (web)')
const outDir = path.join(uiRoot, 'src/assets/fonts/inter')

// Standard per-script unicode ranges (same slicing scheme font CDNs use)
export const ranges = {
	latin: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
	'latin-ext':
		'U+0100-02AF, U+0259, U+1E00-1EFF, U+2020, U+20A0-20AB, U+20AD-20CF, U+2113, U+2C60-2C7F, U+A720-A7FF',
	cyrillic: 'U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116',
	'cyrillic-ext':
		'U+0460-052F, U+1C80-1C88, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F',
	greek: 'U+0370-03FF',
	vietnamese:
		'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+1EA0-1EF9, U+20AB',
}

function rangeToText(rangeString) {
	let text = ''
	for (const part of rangeString.split(',')) {
		const match = part.trim().match(/^U\+([0-9A-F]+)(?:-([0-9A-F]+))?$/i)
		if (!match) continue
		const start = parseInt(match[1], 16)
		const end = match[2] ? parseInt(match[2], 16) : start
		for (let code = start; code <= end; code++) {
			// Skip surrogates
			if (code >= 0xd800 && code <= 0xdfff) continue
			text += String.fromCodePoint(code)
		}
	}
	return text
}

await fs.mkdir(outDir, {recursive: true})
for (const [style, sourceFile] of [
	['roman', 'Inter-roman.var.woff2'],
	['italic', 'Inter-italic.var.woff2'],
]) {
	const source = await fs.readFile(path.join(interDir, sourceFile))
	for (const [slice, rangeString] of Object.entries(ranges)) {
		const outPath = path.join(outDir, `inter-${style}-${slice}.var.woff2`)
		const subset = await subsetFont(source, rangeToText(rangeString), {targetFormat: 'woff2'})
		await fs.writeFile(outPath, subset)
		console.log(`subset-inter: ${path.basename(outPath)} ${(subset.length / 1024).toFixed(1)}KB`)
	}
}
