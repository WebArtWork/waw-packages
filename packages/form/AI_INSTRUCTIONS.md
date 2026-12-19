# waw-form: AI agent guide

**Purpose:** forms and form components for App ITKP front ends (`@wawjs/ngx-form`), stored in MongoDB.

- Collections: `Form` (`form.collection.js`) and `Formcomponent` (`form.component.collection.js`). A form keeps its embedded `components` and `active` flag for clients that save forms whole; `Formcomponent` stores components on their own, linked by `formId`.
- CRUD from `module.json` through waw-sem: `/api/form/*` (update keys `title`, `formId`, `active`, `components`) and `/api/formcomponent/*`. Reads are public; create, update and delete need the `admin` role. A form belongs to the request host (`domain`) unless `appId` is given.
- Known issue: `form.api.js` registers `/status` again (waw-sem already does). Remove it in the next change to this package.
