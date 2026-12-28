const millisecondsToStart = 10_000;

export function download(name: string, type: string, content: string) {
	const url = URL.createObjectURL(new Blob([content], { type }));
	const link = document.createElement('a');
	link.href = url;
	link.download = name;
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), millisecondsToStart);
}
