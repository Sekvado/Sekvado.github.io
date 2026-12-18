// "Prøv gratis" on the front pages shows only while self-service is open, the switch in Platform.
// Runs in <head>: its place is kept until the answer, so nothing moves when it is open. Closed, no
// answer in 2 seconds or no script: the page is as without it.
(async () => {
	const { dataset } = document.documentElement;
	dataset.trial = 'wait';
	try {
		const response = await fetch(`${window.SEKVADO_API_BASE}/odata/v4/public/selfServiceOpen()`, { signal: AbortSignal.timeout(2000) });
		if (!response.ok || (await response.json()).value !== true) throw new Error('closed');
		dataset.trial = 'open';
	} catch {
		delete dataset.trial;
	}
})();
