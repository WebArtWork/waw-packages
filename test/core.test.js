const { test } = require('node:test');
const assert = require('node:assert/strict');

test('core: adds waw.wait and waw.http', async () => {
	const waw = {};
	await require('../packages/core/index.js')(waw);
	assert.equal(typeof waw.wait, 'function');
	assert.equal(typeof waw.http, 'function');
	const started = Date.now();
	await waw.wait(20);
	assert.ok(Date.now() - started >= 15);
});
