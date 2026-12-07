<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { createPlayCanvasApp, type PlayCanvasApp } from '$lib/playcanvas/create-app';
	import { createOrbitCamera } from '$lib/playcanvas/orbit-camera';
	import { worldBounds } from '$lib/world/mount';

	// Meshes come from `bun scripts/meshy.ts`, which copies the GLB into static/candles/.
	const CANDLE = {
		id: 'bhaskara-healing',
		mantra: 'ॐ भास्कराय नमः',
		roman: 'Om Bhaskaraya Namaha'
	};
	const HEIGHT = 2;
	const WAXES = [
		{ name: 'smoky black', rgb: [0.06, 0.055, 0.06], glow: 0.0 },
		{ name: 'sun gold', rgb: [0.85, 0.55, 0.12], glow: 0.12 },
		{ name: 'red', rgb: [0.55, 0.05, 0.04], glow: 0.08 },
		{ name: 'beeswax', rgb: [0.83, 0.68, 0.38], glow: 0.1 }
	] as const;

	const version = page.url.searchParams.get('v') ?? 'v1';
	const url = `/candles/${CANDLE.id}/${version}.glb`;

	let canvas: HTMLCanvasElement;
	let status = $state<'loading' | 'ready' | 'missing' | 'error'>('loading');
	let error = $state('');
	let wax = $state(0);
	let lit = $state(true);
	let apply: (() => void) | null = null;

	$effect(() => {
		void wax;
		void lit;
		apply?.();
	});

	onMount(() => {
		let pcState: PlayCanvasApp | null = null;
		let orbit: ReturnType<typeof createOrbitCamera> | null = null;
		let destroyed = false;

		async function init() {
			const head = await fetch(url, { method: 'HEAD' });
			// The dev server answers unknown paths with the HTML shell, so check the type too.
			if (!head.ok || head.headers.get('content-type')?.includes('text/html')) {
				status = 'missing';
				return;
			}

			pcState = await createPlayCanvasApp({ canvas });
			if (destroyed) return pcState.app.destroy();
			const { pc, app } = pcState;

			const asset = new pc.Asset(CANDLE.id, 'container', { url });
			await new Promise<void>((resolve, reject) => {
				asset.once('load', () => resolve());
				asset.once('error', (err: unknown) => reject(new Error(String(err))));
				app.assets.add(asset);
				app.assets.load(asset);
			});
			if (destroyed) return;

			const model = (
				asset.resource as import('playcanvas').ContainerResource
			).instantiateRenderEntity();
			app.root.addChild(model);

			// Stand it on the origin at a fixed height, whatever scale Meshy exported.
			let b = worldBounds(pcState)!;
			const s = HEIGHT / (b.half[1] * 2);
			model.setLocalScale(s, s, s);
			b = worldBounds(pcState)!;
			model.setLocalPosition(-b.center[0], -(b.center[1] - b.half[1]), -b.center[2]);

			const material = new pc.StandardMaterial();
			material.gloss = 0.55;
			material.metalness = 0;
			material.useMetalness = true;
			for (const render of model.findComponents(
				'render'
			) as import('playcanvas').RenderComponent[]) {
				for (const mi of render.meshInstances) mi.material = material;
			}

			app.scene.ambientLight = new pc.Color(0.16, 0.15, 0.18);
			const light = (
				name: string,
				color: [number, number, number],
				intensity: number,
				euler: [number, number, number]
			) => {
				const e = new pc.Entity(name);
				e.addComponent('light', { type: 'directional', color: new pc.Color(...color), intensity });
				e.setLocalEulerAngles(...euler);
				app.root.addChild(e);
			};
			light('key', [1, 0.95, 0.88], 1.6, [50, 35, 0]);
			light('rim', [0.55, 0.65, 1], 1.1, [30, -150, 0]);

			const flame = new pc.Entity('flame');
			flame.addComponent('light', {
				type: 'omni',
				color: new pc.Color(1, 0.62, 0.22),
				intensity: 3,
				range: HEIGHT * 2.5
			});
			flame.setLocalPosition(0, HEIGHT + 0.12, 0);
			app.root.addChild(flame);

			const camera = new pc.Entity('camera');
			camera.addComponent('camera', {
				clearColor: new pc.Color(0.025, 0.02, 0.03),
				toneMapping: pc.TONEMAP_ACES,
				nearClip: 0.05,
				farClip: 100
			});
			app.root.addChild(camera);
			orbit = createOrbitCamera(canvas, camera, pc, {
				yaw: 25,
				pitch: 8,
				distance: HEIGHT * 2.2,
				target: [0, HEIGHT / 2, 0],
				minDistance: 0.4,
				maxDistance: 20
			});

			apply = () => {
				const w = WAXES[wax]!;
				material.diffuse = new pc.Color(...w.rgb);
				// Cheap stand-in for light passing through wax: a little of its own colour, more when lit.
				const g = w.glow * (lit ? 1.6 : 0.6);
				material.emissive = new pc.Color(w.rgb[0] * g, w.rgb[1] * g, w.rgb[2] * g);
				material.update();
				flame.enabled = lit;
			};
			apply();

			app.on('update', () => {
				orbit?.update();
				if (lit)
					flame.light!.intensity =
						3 + Math.sin(performance.now() / 90) * 0.25 + Math.random() * 0.2;
			});
			status = 'ready';
		}

		init().catch((err) => {
			error = err instanceof Error ? err.message : String(err);
			status = 'error';
		});

		return () => {
			destroyed = true;
			apply = null;
			orbit?.destroy();
			pcState?.app.destroy();
		};
	});
</script>

<svelte:head>
	<title>Candle — {CANDLE.roman}</title>
</svelte:head>

<canvas bind:this={canvas} class="fixed inset-0 h-full w-full bg-[#06050a]"></canvas>

<div class="pointer-events-none fixed top-4 left-4 font-mono text-xs text-amber-200/70">
	<a class="pointer-events-auto text-amber-300 hover:underline" href="/">lab</a>
	· drag to turn · wheel to zoom
</div>

<div
	class="pointer-events-none fixed inset-x-0 bottom-6 flex flex-col items-center gap-3 px-4 text-center"
>
	<div>
		<div class="text-2xl text-amber-200">{CANDLE.mantra}</div>
		<div class="font-mono text-xs tracking-widest text-amber-200/60">{CANDLE.roman}</div>
	</div>
	{#if status === 'ready'}
		<div class="pointer-events-auto flex flex-wrap justify-center gap-2 font-mono text-xs">
			{#each WAXES as w, i}
				<button
					class="border px-3 py-1.5 {wax === i
						? 'border-amber-300 text-amber-200'
						: 'border-amber-900/60 text-amber-200/50 hover:border-amber-500/60'}"
					onclick={() => (wax = i)}>{w.name}</button
				>
			{/each}
			<button
				class="border border-amber-900/60 px-3 py-1.5 text-amber-200/70 hover:border-amber-500/60"
				onclick={() => (lit = !lit)}>{lit ? 'snuff' : 'light'}</button
			>
		</div>
	{/if}
</div>

{#if status !== 'ready'}
	<div
		class="pointer-events-none fixed inset-0 flex items-center justify-center px-6 text-center font-mono text-sm"
	>
		{#if status === 'loading'}
			<p class="text-amber-200/70">Loading candle…</p>
		{:else if status === 'missing'}
			<p class="max-w-md text-amber-200/80">
				No model at <span class="text-amber-300">{url}</span> yet. Generate one with
				<span class="text-amber-300">bun scripts/meshy.ts text cad/candles/{CANDLE.id}</span>.
			</p>
		{:else}
			<p class="text-red-400">{error}</p>
		{/if}
	</div>
{/if}
