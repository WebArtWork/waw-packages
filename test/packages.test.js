const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const packagesDir = path.join(__dirname, '..', 'packages');
const packages = fs.readdirSync(packagesDir);

const jsFiles = dir =>
	fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
		if (entry.name === 'node_modules' || entry.name === 'test') return [];
		const full = path.join(dir, entry.name);
		return entry.isDirectory() ? jsFiles(full) : full.endsWith('.js') ? [full] : [];
	});

for (const name of packages) {
	const dir = path.join(packagesDir, name);

	test(`${name}: every file is valid JavaScript`, () => {
		for (const file of jsFiles(dir)) {
			// Scaffold templates hold placeholders such as CNAME, but they still parse.
			execFileSync(process.execPath, ['--check', file]);
		}
	});

	test(`${name}: module files export a function waw can call`, () => {
		const loaded = jsFiles(dir).filter(file => {
			const base = path.basename(file);
			if (file.includes(`${path.sep}module${path.sep}`)) return false;
			return base === 'index.js' || base.endsWith('collection.js') || base.endsWith('api.js');
		});
		for (const file of loaded) {
			assert.equal(typeof require(file), 'function', `${path.relative(packagesDir, file)}`);
		}
	});

	test(`${name}: every package it requires is a declared dependency`, () => {
		const pkg = require(path.join(dir, 'package.json'));
		const declared = new Set(Object.keys(pkg.dependencies || {}));
		const builtins = new Set(require('node:module').builtinModules);
		// Optional or project-provided modules, loaded inside try/catch.
		const optional = new Set(['sharp']);
		for (const file of jsFiles(dir)) {
			if (file.includes(`${path.sep}module${path.sep}`)) continue;
			const source = fs.readFileSync(file, 'utf8');
			for (const [, spec] of source.matchAll(/require\(\s*['"]([^'"]+)['"]\s*\)/g)) {
				if (spec.startsWith('.') || spec.startsWith('node:') || builtins.has(spec))
					continue;
				const pkgName = spec.startsWith('@')
					? spec.split('/').slice(0, 2).join('/')
					: spec.split('/')[0];
				if (optional.has(pkgName)) continue;
				assert.ok(
					declared.has(pkgName),
					`${name} requires ${pkgName} but does not declare it`,
				);
			}
		}
	});
}
