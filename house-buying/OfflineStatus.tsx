import { useEffect, useState } from "react";
/** Register only under this app's subpath; no data or external resources are cached. */
export function OfflineStatus() {
	const [status, setStatus] = useState("Preparing offline files…");
	useEffect(() => {
		let mounted = true;
		if (!("serviceWorker" in navigator)) {
			setStatus("Offline reload is unavailable in this browser.");
			return;
		}
		const root = new URL(
			`${import.meta.env.BASE_URL}house-buying/`,
			location.origin,
		);
		navigator.serviceWorker
			.register(new URL("service-worker.js", root), { scope: root.pathname })
			.then(() => navigator.serviceWorker.ready)
			.then((registration) => {
				const resources = performance
					.getEntriesByType("resource")
					.map((entry) => entry.name)
					.filter((raw) => {
						try {
							const url = new URL(raw);
							return (
								url.origin === location.origin &&
								url.pathname.startsWith(`${import.meta.env.BASE_URL}_astro/`)
							);
						} catch {
							return false;
						}
					});
				if (!registration.active || !resources.length)
					throw new Error("Build assets not available");
				const channel = new MessageChannel();
				channel.port1.onmessage = (event) => {
					if (mounted)
						setStatus(
							event.data?.ok
								? "Offline files saved for this browser."
								: "Some offline files could not be saved.",
						);
					channel.port1.close();
				};
				registration.active.postMessage(
					{ type: "CACHE_ASSETS", urls: [...new Set(resources)] },
					[channel.port2],
				);
			})
			.catch(() => {
				if (mounted)
					setStatus("Offline reload could not be prepared in this browser.");
			});
		return () => {
			mounted = false;
		};
	}, []);
	return <p role="status">{status}</p>;
}
