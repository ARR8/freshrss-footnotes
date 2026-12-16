(() => {
	'use strict';

	const stream = document.querySelector('main#stream:is(.normal, .reader)');
	if (!stream) {
		return;
	}

	const processedEntries = new WeakSet();
	const localTargets = new WeakSet();

	const anchorOrigins = new WeakMap();
	const scrollPositions = new WeakMap();
	const navigation = window.navigation;

	navigation?.addEventListener('currententrychange', ({from, navigationType}) => {
		const current = navigation.currentEntry;
		if (!current) {
			return;
		}

		if (navigationType === 'push' && localTargets.has(document.getElementById(location.hash.slice(1)))) {
			// The anchor navigation has committed, and the browser has yet to scroll.
			anchorOrigins.set(current, from);
		} else if (navigationType !== 'traverse'
			|| (anchorOrigins.get(from) !== current && anchorOrigins.get(current) !== from)) {
			return;
		}

		scrollPositions.set(from, {left: window.scrollX, top: window.scrollY});
		if (navigationType === 'traverse' && history.scrollRestoration === 'manual') {
			const position = scrollPositions.get(current);
			if (position) {
				window.scrollTo({...position, behavior: 'instant'});
			}
		}
	});

	function parseUrl(href, base) {
		try {
			return new URL(href, base);
		} catch {
			return null;
		}
	}

	function localFragment(href, articleUrl) {
		href = href.trim();
		if (href.startsWith('#')) {
			return href.slice(1);
		}

		const destination = parseUrl(href, articleUrl ?? undefined);
		if (!articleUrl || !destination?.hash) {
			return '';
		}
		const fragment = destination.hash.slice(1);
		destination.hash = '';
		return destination.href === articleUrl.href ? fragment : '';
	}

	function decodeFragment(fragment) {
		try {
			return decodeURIComponent(fragment);
		} catch {
			return fragment;
		}
	}

	function localizeEntry(entry) {
		if (!(entry instanceof HTMLElement) || !entry.matches('.flux[data-entry][data-link]')
			|| !/^\d+$/.test(entry.dataset.entry) || processedEntries.has(entry)) {
			return;
		}
		const text = entry.querySelector(':scope > .flux_content > .content > .text');
		if (!text) {
			return;
		}
		processedEntries.add(entry);

		const articleUrl = parseUrl(entry.dataset.link);
		if (articleUrl) {
			articleUrl.hash = '';
		}

		const targetsById = new Map();
		const targetsByName = new Map();
		const targetSelector = '[data-sanitized-id], [id], a[name], a[data-sanitized-name]';
		for (const target of text.querySelectorAll(targetSelector)) {
			if (!(target instanceof HTMLElement)) {
				continue;
			}
			// FreshRSS keeps original IDs in data-sanitized-id.
			for (const id of [target.getAttribute('data-sanitized-id'), target.id]) {
				if (id && !targetsById.has(id)) {
					targetsById.set(id, target);
				}
			}
			if (target instanceof HTMLAnchorElement) {
				const name = target.getAttribute('data-sanitized-name') || target.name;
				if (name && !targetsByName.has(name)) {
					targetsByName.set(name, target);
				}
			}
		}

		const localLinks = new WeakSet();
		const targetIds = new Map();
		let targetNumber = 0;
		for (const link of text.querySelectorAll('a[href*="#"]')) {
			if (!(link instanceof HTMLAnchorElement)) {
				continue;
			}
			const fragment = localFragment(link.getAttribute('href'), articleUrl);
			const decodedFragment = decodeFragment(fragment);
			// HTML fragment navigation prefers an ID over a legacy anchor name.
			const target = targetsById.get(decodedFragment) ?? targetsById.get(fragment)
				?? targetsByName.get(decodedFragment) ?? targetsByName.get(fragment);
			if (!target) {
				continue;
			}

			let id = targetIds.get(target);
			if (!id) {
				// Keep repeated IDs such as "fn1" in different articles independent.
				do {
					id = `local-footnotes-${entry.dataset.entry}-${++targetNumber}`;
				} while (document.getElementById(id));
				target.id = id;
				localTargets.add(target);
				targetIds.set(target, id);
			}
			link.setAttribute('href', '#' + id);
			link.removeAttribute('target');
			localLinks.add(link);
		}

		if (targetIds.size > 0) {
			text.addEventListener('click', event => {
				if (event.target instanceof Element && localLinks.has(event.target.closest('a'))) {
					// Stop FreshRSS's stream handler from forcing a new tab. The browser still follows the anchor.
					event.stopPropagation();
				}
			});
		}
	}

	for (const entry of stream.children) {
		localizeEntry(entry);
	}
	new MutationObserver(records => {
		for (const record of records) {
			for (const entry of record.addedNodes) {
				localizeEntry(entry);
			}
		}
	}).observe(stream, {childList: true});
})();
