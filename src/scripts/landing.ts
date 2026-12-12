import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(Flip, ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const motion = gsap.matchMedia();

function setupMenu() {
	const toggle = document.querySelector<HTMLButtonElement>('[data-menu-button]');
	const nav = document.querySelector<HTMLElement>('#site-nav');
	if (!toggle || !nav) return;

	const narrow = window.matchMedia('(max-width: 820px)');
	const setExpanded = (expanded: boolean) => {
		toggle.setAttribute('aria-expanded', String(expanded));
		toggle.setAttribute('aria-label', expanded ? 'Cerrar menú' : 'Abrir menú');
		nav.toggleAttribute('data-collapsed', !expanded && narrow.matches);
	};

	toggle.hidden = false;
	setExpanded(false);
	toggle.addEventListener('click', () => setExpanded(toggle.getAttribute('aria-expanded') === 'false'));
	narrow.addEventListener('change', () => setExpanded(false));
	nav.addEventListener('click', (event) => {
		if ((event.target as Element).closest('a')) setExpanded(false);
	});
	document.addEventListener('keydown', (event) => {
		if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
		setExpanded(false);
		toggle.focus();
	});
}

function setupHero() {
	const hero = document.querySelector<HTMLElement>('[data-hero]');
	const featuredName = hero?.querySelector<HTMLElement>('[data-hero-name]');
	const controls = hero?.querySelector<HTMLElement>('[data-hero-controls]');
	if (!hero || !featuredName || !controls) return;

	const bottles = [...hero.querySelectorAll<HTMLElement>('[data-bottle]')];
	const swatches = [...controls.querySelectorAll<HTMLButtonElement>('[data-color]')];
	const positions = ['front', 'left', 'right'];
	let moveBottles = (update: () => void) => update();

	motion.add('(prefers-reduced-motion: no-preference)', (context) => {
		const images = bottles.map((bottle) => bottle.querySelector('img'));
		const entrance = gsap.timeline({ defaults: { ease: 'sine.inOut' } });
		entrance
			.addLabel('arrive')
			.from(images, { y: 28, duration: .95, stagger: .06, ease: 'power3.out' }, 'arrive')
			.addLabel('float', 'arrive+=1.05')
			.to(images, { y: (index: number) => index === 1 ? 6 : -9, duration: 1.2, stagger: .07 }, 'float')
			.to(images, { y: 0, duration: 1.15, stagger: .07, clearProps: 'transform' }, '>');
		context.add('changeFeatured', (update: () => void) => {
			const state = Flip.getState(bottles);
			update();
			Flip.from(state, { duration: .66, ease: 'power3.inOut', scale: true });
		});
		moveBottles = (update) => context.changeFeatured(update);
		return () => {
			moveBottles = (update) => update();
		};
	});

	controls.hidden = false;
	controls.addEventListener('click', (event) => {
		const button = (event.target as Element).closest<HTMLButtonElement>('[data-color]');
		if (!button || button.getAttribute('aria-pressed') === 'true') return;
		const index = bottles.findIndex((bottle) => bottle.dataset.bottle === button.dataset.color);
		if (index < 0) return;

		moveBottles(() => {
			bottles.forEach((bottle, position) => {
				bottle.dataset.position = positions[(position - index + positions.length) % positions.length];
			});
		});
		swatches.forEach((swatch) => swatch.setAttribute('aria-pressed', String(swatch === button)));
		featuredName.textContent = button.dataset.label ?? '';
	});
}

function setupCatalog() {
	const catalog = document.querySelector<HTMLElement>('[data-catalog]');
	const rail = catalog?.querySelector<HTMLElement>('#product-rail');
	const controls = catalog?.querySelector<HTMLElement>('[data-rail-controls]');
	const previous = controls?.querySelector<HTMLButtonElement>('[data-prev]');
	const next = controls?.querySelector<HTMLButtonElement>('[data-next]');
	if (!catalog || !rail || !controls || !previous || !next) return;

	const cards = [...rail.querySelectorAll<HTMLElement>('.product-card')];
	const behavior = (): ScrollBehavior => reducedMotion.matches ? 'instant' : 'smooth';
	const updateControls = () => {
		previous.setAttribute('aria-disabled', String(rail.scrollLeft <= 2));
		next.setAttribute('aria-disabled', String(rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2));
	};
	const go = (direction: -1 | 1) => {
		const first = cards[0]?.getBoundingClientRect().left ?? 0;
		const offsets = cards.map((card) => card.getBoundingClientRect().left - first);
		const reachable = offsets.filter((offset) => direction === 1 ? offset > rail.scrollLeft + 3 : offset < rail.scrollLeft - 3);
		const left = direction === 1 ? reachable[0] : reachable.at(-1);
		rail.scrollTo({ left: left ?? 0, behavior: behavior() });
	};

	controls.hidden = false;
	previous.addEventListener('click', () => {
		if (previous.getAttribute('aria-disabled') === 'false') go(-1);
	});
	next.addEventListener('click', () => {
		if (next.getAttribute('aria-disabled') === 'false') go(1);
	});
	rail.addEventListener('scroll', updateControls, { passive: true });
	new ResizeObserver(updateControls).observe(rail);
	updateControls();

	rail.addEventListener('keydown', (event) => {
		if (event.target !== rail) return;
		switch (event.key) {
			case 'ArrowLeft': go(-1); break;
			case 'ArrowRight': go(1); break;
			case 'Home': rail.scrollTo({ left: 0, behavior: behavior() }); break;
			case 'End': rail.scrollTo({ left: rail.scrollWidth, behavior: behavior() }); break;
			default: return;
		}
		event.preventDefault();
	});

	let drag: { id: number; startX: number; scrollLeft: number } | undefined;
	let suppressClick = false;
	rail.addEventListener('pointerdown', (event) => {
		if (event.pointerType !== 'mouse' || event.button !== 0) return;
		suppressClick = false;
		drag = { id: event.pointerId, startX: event.clientX, scrollLeft: rail.scrollLeft };
	});
	rail.addEventListener('dragstart', (event) => event.preventDefault());
	rail.addEventListener('pointermove', (event) => {
		if (drag?.id !== event.pointerId || event.buttons !== 1) return;
		const delta = event.clientX - drag.startX;
		if (!suppressClick && Math.abs(delta) < 8) return;
		if (!suppressClick) {
			suppressClick = true;
			rail.setPointerCapture(event.pointerId);
			rail.setAttribute('data-dragging', '');
		}
		rail.scrollLeft = drag.scrollLeft - delta;
	});

	function endDrag() {
		drag = undefined;
		rail?.removeAttribute('data-dragging');
	}
	rail.addEventListener('pointerup', endDrag);
	rail.addEventListener('pointercancel', endDrag);
	rail.addEventListener('lostpointercapture', endDrag);
	rail.addEventListener('click', (event) => {
		if (!suppressClick || event.detail === 0) return;
		suppressClick = false;
		event.preventDefault();
		event.stopImmediatePropagation();
	}, true);
}

function setupFloors() {
	const options = document.querySelector<HTMLElement>('[data-floor-options]');
	const results = document.querySelector<HTMLElement>('[data-floor-results]');
	if (!options || !results) return;
	const tabs = [...options.querySelectorAll<HTMLAnchorElement>('[data-floor-link]')];
	const panels = [...results.querySelectorAll<HTMLElement>('[data-floor-panel]')];
	if (tabs.length === 0 || tabs.length !== panels.length) return;

	const select = (index: number) => {
		tabs.forEach((tab, position) => {
			const selected = position === index;
			tab.setAttribute('aria-selected', String(selected));
			tab.tabIndex = selected ? 0 : -1;
			panels[position].hidden = !selected;
		});
	};
	options.setAttribute('role', 'tablist');
	tabs.forEach((tab, index) => {
		const panel = panels[index];
		tab.setAttribute('role', 'tab');
		tab.setAttribute('aria-controls', panel.id);
		panel.setAttribute('role', 'tabpanel');
		panel.setAttribute('aria-labelledby', tab.id);
		panel.tabIndex = 0;
		const activate = () => {
			select(index);
			history.replaceState(history.state, '', '#' + panel.id);
		};
		tab.addEventListener('click', (event) => {
			event.preventDefault();
			activate();
		});
		tab.addEventListener('keydown', (event) => {
			let next: number;
			switch (event.key) {
				case 'ArrowRight':
				case 'ArrowDown': next = (index + 1) % tabs.length; break;
				case 'ArrowLeft':
				case 'ArrowUp': next = (index + tabs.length - 1) % tabs.length; break;
				case 'Home': next = 0; break;
				case 'End': next = tabs.length - 1; break;
				case ' ': event.preventDefault(); activate(); return;
				default: return;
			}
			event.preventDefault();
			tabs[next].click();
			tabs[next].focus();
		});
	});

	const selectFromHash = () => {
		const linked = panels.findIndex((panel) => '#' + panel.id === location.hash);
		if (linked >= 0) select(linked);
	};
	select(0);
	selectFromHash();
	window.addEventListener('hashchange', selectFromHash);
}

function setupProductDetails() {
	const dialog = document.querySelector<HTMLDialogElement>('[data-product-dialog]');
	const close = dialog?.querySelector<HTMLButtonElement>('[data-dialog-close]');
	const title = dialog?.querySelector<HTMLElement>('[data-dialog-title]');
	const line = dialog?.querySelector<HTMLElement>('[data-dialog-line]');
	const price = dialog?.querySelector<HTMLElement>('[data-dialog-price]');
	const body = dialog?.querySelector<HTMLElement>('[data-dialog-body]');
	if (!dialog || !close || !title || !line || !price || !body) return;

	let opener: HTMLElement | undefined;

	const showDetails = (detail: HTMLDetailsElement, trigger: HTMLElement) => {
		const product = detail.closest('.product-body');
		const content = detail.querySelector('.product-detail-content');
		if (!product || !content) return;
		title.textContent = product.querySelector('h3')?.textContent ?? '';
		line.textContent = product.querySelector('.product-line')?.textContent ?? '';
		price.textContent = product.querySelector('.price')?.textContent ?? '';
		price.hidden = !price.textContent;
		body.replaceChildren(...Array.from(content.childNodes, (child) => child.cloneNode(true)));
		opener = trigger;
		dialog.showModal();
	};

	document.addEventListener('click', (event) => {
		const target = event.target as Element;
		const summary = target.closest<HTMLElement>('.product-detail > summary');
		const link = target.closest<HTMLAnchorElement>('[data-product-link]');
		const linkedDetail = link?.hash ? document.getElementById(link.hash.slice(1)) : undefined;
		const detail = summary?.closest('.product-detail') ?? linkedDetail;
		const trigger = summary ?? link;
		if (!(detail instanceof HTMLDetailsElement) || !trigger || event.defaultPrevented) return;
		if (link && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
		event.preventDefault();
		showDetails(detail, trigger);
	});
	close.addEventListener('click', () => dialog.close());
	dialog.addEventListener('click', (event) => {
		if ((event.target as Element).closest('[data-close-dialog]')) {
			opener = undefined;
			dialog.close();
		}
	});
	dialog.addEventListener('close', () => {
		opener?.focus({ preventScroll: true });
		opener = undefined;
	});

	const target = document.getElementById(location.hash.slice(1));
	if (target instanceof HTMLDetailsElement && target.matches('.product-detail')) target.open = true;
}

setupMenu();
setupCatalog();
setupFloors();
setupProductDetails();
setupHero();

motion.add('(prefers-reduced-motion: no-preference)', () => {
	const feature = document.querySelector('[data-feature-bottle]');
	if (!feature) return;
	gsap.fromTo(feature, { y: 24 }, {
		y: -10,
		ease: 'none',
		scrollTrigger: { trigger: '.feature', start: 'top bottom', end: 'bottom top', scrub: .45 },
	});
});
