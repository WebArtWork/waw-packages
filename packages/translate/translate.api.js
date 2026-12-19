module.exports = async waw => {
	const byId = req => ({ _id: req.body._id });

	// unique(req) returns the query a new record must not match, or null when anything goes.
	const crud = unique => {
		const ensure = waw.role('admin', async (req, res, next) => {
			req.body = req.body || {};
			const query = unique && unique(req.body);

			try {
				if (query && (!req.body.text || (await query.model.countDocuments(query.filter)))) {
					return res.json(false);
				}
			} catch {
				// An id that is not an ObjectId: sem does not await this hook, so answer here.
				return res.status(400).json(false);
			}
			next();
		});

		return {
			get: { ensure: waw.next, query: () => ({}) },
			fetch: { ensure: waw.next, query: byId },
			create: { ensure },
			update: { ensure: waw.role('admin'), query: byId },
			delete: { ensure: waw.role('admin'), query: byId },
		};
	};

	// A translation is unique per phrase and language, so the same text ("OK") can exist in several languages.
	waw.crud.config(
		'translate',
		crud(body => ({
			model: waw.Translate,
			filter: { phrase: String(body.phrase ?? ''), language: String(body.language ?? '') },
		})),
	);
	// A phrase is the source text, unique on its own (the collection also has a unique index).
	waw.crud.config(
		'translatephrase',
		crud(body => ({ model: waw.Translatephrase, filter: { text: String(body.text) } })),
	);
	waw.crud.config('translatelanguage', crud());
};
