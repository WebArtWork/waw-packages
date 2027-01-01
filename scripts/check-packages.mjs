// Checks every package against the waw-packages rules (AGENTS.md, "Package rules").
// Run with `npm run check`; CI runs it on every pull request.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const rootPkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const exact = /^\d+\.\d+\.\d+$/;
const errors = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);

const checkExact = (where, deps = {}) => {
	for (const [name, version] of Object.entries(deps)) {
		if (!exact.test(version))
			fail(where, `${name}@${version} must be an exact version (no ^, ~, * or ranges)`);
	}
};

checkExact('package.json devDependencies', rootPkg.devDependencies);

// A package's overrides reach projects through the CLI; the root repeats them, so CI installs and audits the
// same versions (npm ignores the overrides of a workspace).
const checkOverrides = (where, overrides = {}, root = {}) => {
	for (const [name, value] of Object.entries(overrides)) {
		if (typeof value === 'object') checkOverrides(where, value, root[name]);
		else if (!exact.test(value) || root[name] !== value)
			fail(
				where,
				`override ${name}@${value} must be exact and repeated in the root package.json`,
			);
	}
};

const folders = fs.readdirSync(path.join(root, 'packages')).sort();
const listed = rootPkg.workspaces.map(w => w.replace(/^packages\//, '')).sort();
if (folders.join() !== listed.join()) {
	fail('package.json', `workspaces (${listed}) must list every folder in packages/ (${folders})`);
}

for (const name of folders) {
	const dir = path.join(root, 'packages', name);
	const where = `packages/${name}`;
	const read = file => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));

	for (const file of [
		'package.json',
		'module.json',
		'README.md',
		'AI_INSTRUCTIONS.md',
		'BREAKING.md',
		'LICENSE',
	]) {
		if (!fs.existsSync(path.join(dir, file))) fail(where, `${file} is missing`);
	}
	if (
		!fs.existsSync(path.join(dir, 'package.json')) ||
		!fs.existsSync(path.join(dir, 'module.json'))
	)
		continue;

	const pkg = read('package.json');
	const mod = read('module.json');

	if (pkg.name !== `@wawjs/waw-${name}`) fail(where, `name must be @wawjs/waw-${name}`);
	if (!exact.test(pkg.version || '') || !/^2[67]\./.test(pkg.version))
		fail(where, 'version must be 26.x.y or 27.x.y');
	if (pkg.license !== 'MIT') fail(where, 'license must be MIT');
	if (pkg.publishConfig?.access !== 'public') fail(where, 'publishConfig.access must be public');
	if (pkg.repository?.directory !== where) fail(where, `repository.directory must be ${where}`);
	if (!Array.isArray(pkg.files) || !pkg.files.length)
		fail(where, 'files must list what is published');
	if (pkg.engines?.node !== '>=24') fail(where, 'engines.node must be >=24');
	if (!pkg.description) fail(where, 'description is missing');
	checkExact(`${where}/package.json dependencies`, pkg.dependencies);
	checkOverrides(`${where}/package.json`, pkg.overrides, rootPkg.overrides);
	if (pkg.peerDependencies)
		fail(where, 'peerDependencies are not used: waw installs each module in its own folder');

	if (!mod.name) fail(`${where}/module.json`, 'name is missing');
	if (mod.dependencies && Object.keys(mod.dependencies).length) {
		fail(
			`${where}/module.json`,
			'dependencies belong in package.json, where npm installs them with the package',
		);
	}
	if (mod.repo)
		fail(
			`${where}/module.json`,
			'repo is not used for npm modules (waw sync would overwrite the package from git)',
		);
}

if (errors.length) {
	console.error(errors.map(e => `- ${e}`).join('\n'));
	console.error(`\n${errors.length} problem(s). See AGENTS.md, "Package rules".`);
	process.exit(1);
}
console.log(`${folders.length} packages follow the rules.`);
