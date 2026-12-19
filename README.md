# waw-packages

The generic modules of [waw](https://github.com/WebArtWork/waw), a modular Node.js framework for REST APIs
(API ITKP, documented at [api.itkamianets.com](https://api.itkamianets.com)).

| Package                                        | What it does                                                         |
| ---------------------------------------------- | -------------------------------------------------------------------- |
| [`@wawjs/waw-core`](packages/core)             | CLI commands and runtime helpers                                     |
| [`@wawjs/waw-sem`](packages/sem)               | Server engine: Express, MongoDB, sessions, Socket.IO, generated CRUD |
| [`@wawjs/waw-cloudflare`](packages/cloudflare) | Cloudflare R2 uploads and signed URLs                                |
| [`@wawjs/waw-form`](packages/form)             | Forms and form components                                            |
| [`@wawjs/waw-translate`](packages/translate)   | Translations, phrases and languages                                  |
| [`@wawjs/waw-telegram`](packages/telegram)     | Telegram contact messages and channels                               |

## Use

Install the CLI and list the modules a project needs, at exact versions, in its `config.json`:

```powershell
npm install -g @wawjs/cli
```

```json
{
	"modules": {
		"core": "26.0.3",
		"sem": "26.0.2"
	}
}
```

`waw` installs each module from npm on start. See each package's README for its routes and config.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The history of each package before this repository is kept in it
(imported from `WebArtWork/waw-<name>`).

## License

MIT
