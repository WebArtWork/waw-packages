module.exports = function (waw) {
	const Schema = waw.mongoose.Schema({
		appId: String,
		domain: String,
		formId: String,

		title: String,
		active: Boolean,
		// Embedded components of forms saved before Formcomponent; @wawjs/ngx-form still sends them.
		components: [
			{
				name: String,
				key: String,
				root: Boolean,
				fields: [{}],
				components: [{}],
			},
		],
	});

	Schema.methods.create = function (obj) {
		this.appId = obj.appId;
		this.domain = obj.domain;
		this.formId = obj.formId;
		this.title = obj.title;
		this.active = !!obj.active;
		this.components = obj.components;
	};

	return (waw.Form = waw.mongoose.model('Form', Schema));
};
