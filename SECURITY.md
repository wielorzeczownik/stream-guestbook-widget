# Security

Thanks for taking the time to look. Please report vulnerabilities privately through [GitHub Security Advisories](https://github.com/wielorzeczownik/stream-guestbook-widget/security/advisories/new) instead of a public issue, so there's a chance to fix them first. You'll be credited in the release notes unless you'd rather not be. Only the latest release gets fixes.

## In scope

The widget reacts to chat and Twitch events, so anyone in chat can send it input. The scope is:

- the chat commands and their permission check (who may reset entries or look up other viewers)
- Channel Points handling
- names from chat that end up in chat replies through `{name}`, `{target}` and `{list}`
- the StreamElements JWT token and the requests that use it to post to chat
- the guestbook data kept in StreamElements storage

Problems in StreamElements itself or in upstream packages (`@tixyel/streamelements`, `motion`) belong to those projects. If a vulnerable version is pinned here, please still let us know so it can be bumped.

## Running it safely

- The JWT token gives full access to your StreamElements account, not just chat. Anyone who can open the overlay editor can read it, so don't share an overlay or export the widget with the token filled in.
- Leave **Let viewers reset their own entry** off unless you're fine with viewers wiping their own history.
- Upload custom textures through the StreamElements library instead of linking images from other sites.
- The widget loads its helper library from jsDelivr, so that service sees the overlay's requests.
