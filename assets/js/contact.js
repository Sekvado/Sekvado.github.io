// The contact form of the front page in each language (Sekvado/Backend, "Contact Form V1"). The texts
// and the form stand in the page's <template>; this puts the form in place and sends it.
(() => {
	const API = `${window.SEKVADO_API_BASE}/odata/v4/public/`;
	const place = document.getElementById('contact-form');
	place.replaceChildren(place.querySelector('template').content);
	const form = place.querySelector('form');
	const button = form.querySelector('button');
	const failed = form.querySelector('.failed');
	const sent = place.querySelector('.sent');
	sent.remove();

	const wait = (ms) => new Promise((done) => setTimeout(done, ms));

	// The captcha: a solution for which the SHA-256 of `challenge:solution` begins with `difficulty`
	// zero bits, as Public's sign-up solves it (solveChallenge in Sekvado/Apps).
	async function solve({ challenge, difficulty }) {
		const encoder = new TextEncoder();
		for (let start = 0; ; start += 256) {
			const hashes = await Promise.all(Array.from({ length: 256 }, (_, n) =>
				crypto.subtle.digest('SHA-256', encoder.encode(`${challenge}:${start + n}`))));
			const found = hashes.findIndex((hash) => Math.clz32(new DataView(hash).getUint32(0)) >= difficulty);
			if (found >= 0) return String(start + found);
			await wait(0);
		}
	}

	async function readForm() {
		const response = await fetch(`${API}contactForm()`, { signal: AbortSignal.timeout(20000) });
		if (!response.ok) throw new Error(`contactForm ${response.status}`);
		const { formToken, challenge } = await response.json();
		const readAt = performance.now();
		return { formToken, challenge: challenge.challenge, solution: await solve(challenge), readAt };
	}

	// The button is only marked as disabled, so the focus stays on it; a press or Enter meanwhile is ignored.
	let sending = false;

	// Read when the visitor enters a field, so an ordinary visit asks for no form. Each is sent once.
	let reading = null;
	form.addEventListener('focusin', (event) => {
		if (!sending && event.target.matches('.field *')) reading ??= readForm().catch(() => null);
	});

	/** Sends the fields; answers the backend's reason code, or null when the message was sent. */
	async function send(fields) {
		const early = reading;
		reading = null;
		const { readAt, ...check } = (await early) ?? (await readForm());
		// The backend refuses a form younger than 3 seconds.
		await wait(Math.max(0, readAt + 3000 - performance.now()));
		const response = await fetch(`${API}submitContact`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...fields, language: document.documentElement.lang, ...check }),
			signal: AbortSignal.timeout(40000),
		});
		return response.ok ? null : (await response.json()).error.code;
	}

	// The backend's own rules, so it never refuses a field.
	const isEmail = (input, value) => !input.validity.typeMismatch && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

	/** The fields' values, or null after marking the wrong ones and going to the first. */
	function checked() {
		const values = { website: form.elements.website.value };
		let first = null;
		for (const input of form.querySelectorAll('.field :is(input, textarea)')) {
			const value = input.value.replace(/[\x00-\x09\x0B-\x1F\x7F]/g, ' ').trim();
			values[input.name] = value;
			const wrong = input.required && !(input.type === 'email' ? isEmail(input, value) : value);
			const text = document.getElementById(`${input.name}-wrong`);
			if (text) text.hidden = !wrong;
			if (wrong) {
				input.setAttribute('aria-invalid', 'true');
				input.setAttribute('aria-describedby', text.id);
				first ??= input;
			} else {
				input.removeAttribute('aria-invalid');
				input.removeAttribute('aria-describedby');
			}
		}
		first?.focus();
		return first ? null : values;
	}

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		if (sending) return;
		failed.hidden = true;
		const fields = checked();
		if (!fields) return;
		sending = true;
		const label = button.textContent;
		button.textContent = button.dataset.sending;
		button.setAttribute('aria-disabled', 'true');
		try {
			let code = await send(fields);
			if (code === 'CONTACT_FORM_EXPIRED') code = await send(fields);
			if (code) throw new Error(code);
			place.replaceChildren(sent);
			sent.focus();
		} catch {
			failed.hidden = false;
		}
		button.textContent = label;
		button.removeAttribute('aria-disabled');
		sending = false;
	});
})();
