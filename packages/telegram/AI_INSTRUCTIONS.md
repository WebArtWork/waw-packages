# waw-telegram: AI agent guide

**Purpose:** Telegram through a grammY bot: `POST /api/telegram/contact` sends a short contact message, and `Telegramchannel` stores channels with CRUD under `/api/telegramchannel/*`.

- Config: `telegram` as the bot token, or `{ "token", "defaultChat" }`; `telegramDefaultChat` or `telegramChat` for the chat. Keep the token in the gitignored `server.json`.
- The `company` field of a channel refers to a project's `company` module, when it has one.
- Known issue, fix first: the contact route is public, has no rate limit or length limit, and takes `chat` from the body, so anyone can make the bot write to any chat it is in. Limit it per IP, cap the message length and send only to a configured or company channel.
