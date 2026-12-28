import { getContext, setContext } from 'svelte';

const key = Symbol('contents');

export type Entry = { folder: string; name: string };
type Add = (entry: Entry) => void;

export const provideContents = (add: Add) => setContext(key, add);
export const addToContents = () => getContext<Add>(key);

export const folderId = (folder: string) => folder.toLowerCase().replaceAll(' ', '-');
export const entryId = ({ folder, name }: Entry) => `${folderId(folder)}-${name}`;
