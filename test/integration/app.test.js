// Starts a waw project with the real CLI runtime, every package of this repository as a local module
// and a MongoDB database, then calls its routes. Run with `npm run test:integration`.
// MongoDB: WAW_TEST_MONGO (default mongodb://127.0.0.1:27017). Without MongoDB the suite is skipped,
// except in CI, where it fails.
const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const mongoose = require('mongoose');

const root = path.join(__dirname, '..', '..');
const mongoBase = (process.env.WAW_TEST_MONGO || 'mongodb://127.0.0.1:27017').replace(/\/$/, '');
const mongoUrl = `${mongoBase}/waw_packages_test_${process.pid}_${Date.now()}`;

const freePort = () =>
	new Promise((resolve, reject) => {
		const server = net.createServer();
		server.on('error', reject);
		server.listen(0, '127.0.0.1', () => {
			const { port } = server.address();
			server.close(() => resolve(port));
		});
	});

const mongoUp = async () => {
	try {
		const conn = await mongoose
			.createConnection(mongoUrl, { serverSelectionTimeoutMS: 2000 })
			.asPromise();
		await conn.close();
		return true;
	} catch {
		return false;
	}
};

// The project folder, inside the repository (.test-app, gitignored) so the packages resolve their
// dependencies from its node_modules: config.json, and a module folder with a copy of each package and the
// test sign-in. Copies, not links: waw skips local module folders that are links.
const createProject = port => {
	fs.mkdirSync(path.join(root, '.test-app'), { recursive: true });
	const dir = fs.mkdtempSync(path.join(root, '.test-app', 'app-'));
	const modules = path.join(dir, 'modules');
	fs.mkdirSync(modules);

	const copy = (from, name) =>
		fs.cpSync(from, path.join(modules, name), {
			recursive: true,
			filter: src => path.basename(src) !== 'node_modules',
		});
	for (const name of fs.readdirSync(path.join(root, 'packages'))) {
		copy(path.join(root, 'packages', name), name);
	}
	copy(path.join(__dirname, 'fixture', 'testauth'), 'testauth');

	const config = {
		name: 'waw-packages-test',
		port,
		server: 'modules',
		mongo: mongoUrl,
		modules: {},
	};
	fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify(config, null, '\t'));
	return dir;
};

const mongoReady = mongoUp();

describe('a waw project with every package', async () => {
	const ready = await mongoReady;
	if (!ready && process.env.CI) throw new Error(`MongoDB is not reachable at ${mongoBase}`);

	let dir, child, base;
	let output = '';

	const call = async (method, url, { user, body } = {}) => {
		const headers = { 'content-type': 'application/json' };
		if (user) headers['x-test-user'] = user;
		const res = await fetch(base + url, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body),
		});
		const text = await res.text();
		let json;
		try {
			json = JSON.parse(text);
		} catch {
			json = undefined;
		}
		return { status: res.status, body: json, text };
	};

	before(
		async () => {
			const port = await freePort();
			base = `http://127.0.0.1:${port}`;
			dir = createProject(port);

			const runtime = require.resolve('@wawjs/cli/util.runtime.js');
			child = spawn(process.execPath, [runtime], { cwd: dir, env: { ...process.env } });
			child.stdout.on('data', d => (output += d));
			child.stderr.on('data', d => (output += d));

			const deadline = Date.now() + 60_000;
			while (Date.now() < deadline) {
				if (child.exitCode !== null) break;
				try {
					if ((await fetch(base + '/status')).status === 200) return;
				} catch {
					// not listening yet
				}
				await new Promise(r => setTimeout(r, 300));
			}
			throw new Error(`The project did not start:\n${output}`);
		},
		{ timeout: 90_000 },
	);

	after(async () => {
		if (child && child.exitCode === null) {
			const exited = new Promise(r => child.once('exit', r));
			child.kill();
			await exited;
		}
		if (ready) {
			const conn = await mongoose.createConnection(mongoUrl).asPromise();
			await conn.dropDatabase();
			await conn.close();
		}
		if (dir) fs.rmSync(dir, { recursive: true, force: true });
	});

	const it = ready ? test : test.skip;

	it('starts, connects to MongoDB and answers /status', async () => {
		const res = await call('GET', '/status');
		assert.equal(res.status, 200);
		assert.equal(res.body, true);
		assert.match(output, /\[mongo\] connected/);
		assert.doesNotMatch(output, /route error|unhandled rejection|Error:/);
	});

	it('translate: anyone reads, only admin writes', async () => {
		assert.deepEqual((await call('GET', '/api/translatelanguage/get')).body, []);

		const language = { name: 'English', code: 'en' };
		assert.equal(
			(await call('POST', '/api/translatelanguage/create', { body: language })).status,
			401,
		);
		assert.equal(
			(await call('POST', '/api/translatelanguage/create', { user: 'user', body: language }))
				.status,
			401,
		);

		const created = await call('POST', '/api/translatelanguage/create', {
			user: 'admin',
			body: language,
		});
		assert.equal(created.status, 200);
		assert.equal(created.body.name, 'English');

		const list = (await call('GET', '/api/translatelanguage/get')).body;
		assert.equal(list.length, 1);

		const del = { _id: created.body._id };
		assert.equal(
			(await call('POST', '/api/translatelanguage/delete', { body: del })).status,
			401,
		);
	});

	it('translate: a translation is unique per phrase and language', async () => {
		const phrase = await call('POST', '/api/translatephrase/create', {
			user: 'admin',
			body: { text: 'OK' },
		});
		assert.equal(phrase.status, 200);
		assert.equal(
			(
				await call('POST', '/api/translatephrase/create', {
					user: 'admin',
					body: { text: 'OK' },
				})
			).body,
			false,
		);

		// Languages are records; a translation points at a phrase and a language by id.
		const language = async name =>
			(await call('POST', '/api/translatelanguage/create', { user: 'admin', body: { name } }))
				.body._id;
		const en = await language('English (unique test)');
		const uk = await language('Ukrainian (unique test)');

		const body = lang => ({ phrase: phrase.body._id, language: lang, text: 'OK' });
		assert.equal(
			(await call('POST', '/api/translate/create', { user: 'admin', body: body(en) })).status,
			200,
		);
		assert.equal(
			(await call('POST', '/api/translate/create', { user: 'admin', body: body(en) })).body,
			false,
		);
		const other = await call('POST', '/api/translate/create', {
			user: 'admin',
			body: body(uk),
		});
		assert.equal(other.status, 200);
		assert.equal(other.body.language, uk);
	});

	it('form: admin creates, the domain is set by the server', async () => {
		const form = {
			title: 'Contact',
			formId: 'contact',
			active: true,
			components: [{ name: 'Input', key: 'email' }],
		};
		assert.equal((await call('POST', '/api/form/create', { body: form })).status, 401);

		const created = await call('POST', '/api/form/create', {
			user: 'admin',
			body: { ...form, domain: 'evil.example' },
		});
		assert.equal(created.status, 200);
		assert.equal(created.body.title, 'Contact');
		assert.equal(created.body.active, true);
		assert.equal(created.body.components[0].key, 'email');
		assert.notEqual(created.body.domain, 'evil.example');

		const list = (await call('GET', '/api/form/get')).body;
		assert.equal(list.length, 1);
	});

	it('cloudflare and telegram stay off without their config', async () => {
		assert.equal(
			(await call('POST', '/api/cloudflare/upload-intent', { user: 'admin', body: {} }))
				.status,
			404,
		);
		assert.equal(
			(await call('POST', '/api/telegram/contact', { body: { message: 'hi' } })).status,
			404,
		);
	});
});
