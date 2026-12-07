#!/usr/bin/env bun
/**
 * Meshy v2 client for candle models.
 *
 *   bun scripts/meshy.ts text  <candle-dir> [--name v1]           # prompt from <candle-dir>/prompt.txt
 *   bun scripts/meshy.ts image <candle-dir> <image-path-or-url> [--name v1]
 *   bun scripts/meshy.ts balance
 *
 * Needs MESHY_API_KEY (bun loads .env). Mesh only, no texture: the viewer supplies the wax.
 * Writes <candle-dir>/models/<name>.{glb,stl,png,json}.
 */
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';

const API = 'https://api.meshy.ai/openapi/v2';
const key = process.env.MESHY_API_KEY;
if (!key) {
	console.error('MESHY_API_KEY is not set (put it in .env)');
	process.exit(1);
}
const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };

type Task = {
	id: string;
	status: 'PENDING' | 'IN_PROGRESS' | 'SUCCEEDED' | 'FAILED' | 'CANCELED';
	progress: number;
	consumed_credits?: number;
	task_error?: { code?: string; message?: string } | null;
	output?: { model_urls?: Record<string, string>; thumbnail_url?: string } | null;
};

async function call(path: string, init?: RequestInit): Promise<Response> {
	const res = await fetch(`${API}${path}`, { ...init, headers });
	if (!res.ok)
		throw new Error(`${init?.method ?? 'GET'} ${path} -> ${res.status} ${await res.text()}`);
	return res;
}

async function wait(id: string): Promise<Task> {
	for (;;) {
		const res = await call(`/tasks/${id}`);
		const task = (await res.json()) as Task;
		console.log(`${task.status} ${task.progress}%`);
		if (task.status === 'SUCCEEDED') return task;
		if (task.status === 'FAILED' || task.status === 'CANCELED')
			throw new Error(`task ${id} ${task.status}: ${JSON.stringify(task.task_error)}`);
		const retry = Number(res.headers.get('Retry-After')) || 5;
		await new Promise((r) => setTimeout(r, retry * 1000));
	}
}

async function toDataUri(src: string): Promise<string> {
	if (/^(https?|data):/.test(src)) return src;
	const mime = {
		'.png': 'image/png',
		'.jpg': 'image/jpeg',
		'.jpeg': 'image/jpeg',
		'.webp': 'image/webp'
	}[extname(src).toLowerCase()];
	if (!mime) throw new Error(`unsupported image type: ${src}`);
	return `data:${mime};base64,${(await readFile(src)).toString('base64')}`;
}

async function save(url: string, path: string) {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`download ${path} -> ${res.status}`);
	await writeFile(path, Buffer.from(await res.arrayBuffer()));
	console.log(`wrote ${path}`);
}

const args = process.argv.slice(2);
const nameAt = args.indexOf('--name');
const name = nameAt >= 0 ? args.splice(nameAt, 2)[1]! : 'v1';
const [cmd, dir, image] = args;

if (cmd === 'balance') {
	// Balance lives on v1; v2 has no equivalent documented.
	const res = await fetch('https://api.meshy.ai/openapi/v1/balance', { headers });
	console.log(res.status, await res.text());
	process.exit(res.ok ? 0 : 1);
}

if ((cmd !== 'text' && cmd !== 'image') || !dir || (cmd === 'image' && !image)) {
	console.error(
		'usage: meshy.ts text <candle-dir> | image <candle-dir> <image> | balance   [--name v1]'
	);
	process.exit(1);
}

// Mesh only; STL keeps the print path open. Size is set in the slicer / CAD, not here.
const common = { should_texture: false, ai_model: 'latest', target_formats: ['glb', 'stl'] };
const body =
	cmd === 'text'
		? { ...common, prompt: (await readFile(join(dir, 'prompt.txt'), 'utf8')).trim() }
		: { ...common, image_url: await toDataUri(image!) };

const created = (await (
	await call(cmd === 'text' ? '/text-to-3d' : '/image-to-3d', {
		method: 'POST',
		body: JSON.stringify(body)
	})
).json()) as Task;
console.log(`task ${created.id}`);

const task = await wait(created.id);
const out = join(dir, 'models');
await mkdir(out, { recursive: true });
await writeFile(
	join(out, `${name}.json`),
	JSON.stringify({ ...task, input: undefined }, null, '\t')
);
const urls = task.output?.model_urls ?? {};
for (const fmt of ['glb', 'stl'])
	if (urls[fmt]) await save(urls[fmt]!, join(out, `${name}.${fmt}`));
if (urls.glb) {
	// The viewer (/candle?v=<name>) reads from static/.
	const pub = join('static', 'candles', basename(dir));
	await mkdir(pub, { recursive: true });
	await copyFile(join(out, `${name}.glb`), join(pub, `${name}.glb`));
	console.log(`wrote ${join(pub, `${name}.glb`)}`);
}
if (task.output?.thumbnail_url) await save(task.output.thumbnail_url, join(out, `${name}.png`));
console.log(`credits used: ${task.consumed_credits ?? '?'}`);
