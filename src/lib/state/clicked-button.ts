export function focusClickedButton({ target }: Event) {
	const button = target instanceof Element ? target.closest('button') : null;
	if (!button || button === document.activeElement) return;
	if (document.activeElement?.contains(button)) button.focus({ preventScroll: true });
}
