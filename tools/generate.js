import { mkdir, readFile, writeFile } from 'node:fs/promises';
import openapiTS, { astToString } from 'openapi-typescript';
import swagger2openapi from 'swagger2openapi';

const manifest = JSON.parse(await readFile(new URL('package.json', import.meta.url), 'utf8'));
const ref = manifest.config.contractsRef;
const contracts = `https://raw.githubusercontent.com/SSinghNet/music-contracts/${ref}`;
const output = new URL('../src/lib/api/schema.d.ts', import.meta.url);

const protoFiles = ['account', 'admin', 'catalog', 'library', 'social', 'spotify', 'types'];
const definitionsFromOtherPackages = new Set(['Any', 'Date', 'NullValue', 'Status']);

async function download(path) {
	const response = await fetch(`${contracts}/${path}`);
	if (!response.ok) throw new Error(`${response.status} for ${response.url}`);
	return response.text();
}

function fieldsThatCanBeUnset(proto) {
	const messages = new Map();
	for (const [, name, body] of proto.matchAll(/^message (\w+) \{(\}|[\s\S]*?^\})/gm)) {
		const fields = body.matchAll(/^\s+(?:optional [\w.]+|google\.protobuf\.\w+) (\w+) = \d+/gm);
		messages.set(name, new Set(Array.from(fields, ([, field]) => field)));
	}
	return messages;
}

function isAlwaysSent(property, definitions) {
	if (property.$ref) return 'enum' in definitions[property.$ref.replace('#/definitions/', '')];
	return 'type' in property && property.format !== 'date-time';
}

function markRequired(definitions, unsetFields) {
	for (const [name, definition] of Object.entries(definitions)) {
		if (definition.type !== 'object' || /(Request|Body)$/.test(name)) continue;
		const message = name.split('.').at(-1);
		if (!unsetFields.has(message) && !definitionsFromOtherPackages.has(message)) {
			throw new Error(`${name} is not in the downloaded proto files`);
		}
		const required = Object.entries(definition.properties ?? {})
			.filter(([field]) => !unsetFields.get(message)?.has(field))
			.filter(([, property]) => isAlwaysSent(property, definitions))
			.map(([field]) => field);
		if (required.length > 0) definition.required = required;
	}
}

const swagger = JSON.parse(await download('gen/openapi/music-central.swagger.json'));
const protos = await Promise.all(
	protoFiles.map((file) => download(`proto/music/central/v1/${file}.proto`))
);

markRequired(swagger.definitions, fieldsThatCanBeUnset(protos.join('\n')));

const { openapi } = await swagger2openapi.convertObj(swagger, { patch: true });
const types = astToString(await openapiTS(openapi));

await mkdir(new URL('.', output), { recursive: true });
await writeFile(output, types);
