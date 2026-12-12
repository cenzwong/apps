/* Cache only this app's navigation and build assets; never cache user data. */
const CACHE = "house-buying-offline-v1";
const root = new URL("./", self.location.href);
const base = new URL("../", root);
const allowed = (url) =>
	url.origin === self.location.origin &&
	(url.pathname === root.pathname ||
		url.pathname.startsWith(`${base.pathname}_astro/`));
self.addEventListener("install", (event) =>
	event.waitUntil(
		(async () => {
			const cache = await caches.open(CACHE);
			await cache.add(root.href);
			await self.skipWaiting();
		})(),
	),
);
self.addEventListener("activate", (event) =>
	event.waitUntil(
		(async () => {
			const names = await caches.keys();
			await Promise.all(
				names
					.filter(
						(name) =>
							name.startsWith("house-buying-offline-") && name !== CACHE,
					)
					.map((name) => caches.delete(name)),
			);
			await self.clients.claim();
		})(),
	),
);
self.addEventListener("message", (event) => {
	if (event.data?.type !== "CACHE_ASSETS" || !Array.isArray(event.data.urls))
		return;
	event.waitUntil(
		(async () => {
			let failures = 0;
			const cache = await caches.open(CACHE);
			for (const raw of event.data.urls) {
				try {
					const url = new URL(raw);
					if (!allowed(url)) continue;
					const response = await fetch(url.href);
					if (!response.ok) throw new Error("Asset unavailable");
					await cache.put(url.href, response);
				} catch {
					failures++;
				}
			}
			event.ports[0]?.postMessage({ ok: failures === 0 });
		})(),
	);
});
self.addEventListener("fetch", (event) => {
	const request = event.request;
	if (request.method !== "GET") return;
	const url = new URL(request.url);
	if (!allowed(url)) return;
	event.respondWith(
		(async () => {
			const cache = await caches.open(CACHE);
			if (request.mode === "navigate") {
				try {
					const response = await fetch(request);
					if (response.ok) await cache.put(root.href, response.clone());
					return response;
				} catch {
					return (await cache.match(root.href)) || Response.error();
				}
			}
			const cached = await cache.match(request);
			if (cached) return cached;
			try {
				const response = await fetch(request);
				if (response.ok) await cache.put(request, response.clone());
				return response;
			} catch {
				return Response.error();
			}
		})(),
	);
});
