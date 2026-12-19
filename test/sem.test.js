const { test } = require('node:test');
const assert = require('node:assert/strict');

const fakeWaw = () => ({ config: {}, exists: () => false });

test('sem: /status answers true', async () => {
	const waw = fakeWaw();
	require('../packages/sem/util.express')(waw);
	await new Promise(resolve => waw.server.listen(0, '127.0.0.1', resolve));
	try {
		const { port } = waw.server.address();
		const res = await fetch(`http://127.0.0.1:${port}/status`);
		assert.equal(res.status, 200);
		assert.equal(await res.json(), true);
	} finally {
		await new Promise(resolve => waw.server.close(resolve));
	}
});

test('sem: waw.role lets a matching role through and answers 401 otherwise', () => {
	const waw = fakeWaw();
	require('../packages/sem/util.express')(waw);
	const run = user => {
		let passed = false;
		let status = 0;
		const res = { status: code => ((status = code), { json: () => {} }) };
		waw.role('admin')({ user }, res, () => (passed = true));
		return { passed, status };
	};
	assert.deepEqual(run({ is: { admin: true } }), { passed: true, status: 0 });
	assert.deepEqual(run({ is: {} }), { passed: false, status: 401 });
	assert.deepEqual(run(undefined), { passed: false, status: 401 });
});
