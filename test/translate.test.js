const { test } = require('node:test');
const assert = require('node:assert/strict');

// A fake waw with sem's role helper, a crud registry and models that count from a fixed list.
const setup = existing => {
	const waw = { config: {}, exists: () => false, crud: { configs: {} } };
	require('../packages/sem/util.express')(waw);
	waw.crud.config = (name, config) => (waw.crud.configs[name] = config);
	const model = { countDocuments: async filter => existing(filter) };
	waw.Translate = model;
	waw.Translatephrase = model;
	return waw;
};

const call = (middleware, req) =>
	new Promise(resolve => {
		const res = {
			statusCode: 200,
			status(code) {
				this.statusCode = code;
				return this;
			},
			json: body => resolve({ status: res.statusCode, body }),
		};
		middleware(req, res, () => resolve({ next: true }));
	});

test('translate: writes need the admin role', async () => {
	const waw = setup(() => 0);
	await require('../packages/translate/translate.api.js')(waw);
	const config = waw.crud.configs.translate;
	const body = { _id: 'x', text: 'OK', phrase: 'p', language: 'l' };

	for (const action of ['create', 'update', 'delete']) {
		assert.equal((await call(config[action].ensure, { body })).status, 401, action);
		assert.equal(
			(await call(config[action].ensure, { user: { is: {} }, body })).status,
			401,
			action,
		);
	}
	assert.deepEqual(await call(config.create.ensure, { user: { is: { admin: true } }, body }), {
		next: true,
	});
});

test('translate: the same text may exist in another language', async () => {
	let seen;
	const waw = setup(filter => ((seen = filter), 0));
	await require('../packages/translate/translate.api.js')(waw);
	const admin = { is: { admin: true } };
	const result = await call(waw.crud.configs.translate.create.ensure, {
		user: admin,
		body: { text: 'OK', phrase: 'p1', language: 'en' },
	});
	assert.deepEqual(result, { next: true });
	assert.deepEqual(seen, { phrase: 'p1', language: 'en' });
});

test('translate: a duplicate for the same phrase and language is refused', async () => {
	const waw = setup(() => 1);
	await require('../packages/translate/translate.api.js')(waw);
	const result = await call(waw.crud.configs.translate.create.ensure, {
		user: { is: { admin: true } },
		body: { text: 'OK', phrase: 'p1', language: 'en' },
	});
	assert.equal(result.body, false);
});
