# waw-form: AI agent guide

**Purpose:** forms and form components for App ITKP front ends, stored in MongoDB.

- Collections: `Form` (`form.collection.js`) and `Formcomponent` (`form.component.collection.js`).
- CRUD from `module.json` through waw-sem: `/api/form/*` and `/api/formcomponent/*`. Reads are public; create, update and delete need the `admin` role. A form belongs to the request host (`domain`) unless `appId` is given.
- Known issue: `form.api.js` registers `/status` again (waw-sem already does). Remove it in the next change to this package.
