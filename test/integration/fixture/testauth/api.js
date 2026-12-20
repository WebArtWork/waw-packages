// Test-only sign-in, never published: the header x-test-user picks who the caller is.
// Projects sign users in with their own local `user` module.
const USERS = {
	admin: { _id: '64b000000000000000000001', is: { admin: true } },
	user: { _id: '64b000000000000000000002', is: {} },
};

module.exports = async waw => {
	waw.app.use((req, res, next) => {
		const user = USERS[req.get('x-test-user')];
		if (user) req.user = user;
		next();
	});
};
