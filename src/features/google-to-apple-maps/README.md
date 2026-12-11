# Google to Apple Maps Converter

This React feature replaces the former static package at the same public route. It preserves the original coordinate, query and place-name extraction order, `q` parameter, `ui`, `api` and `redirect` modes, help page and copy action. The legacy HTML is retained as a browser-test fixture. The published package theme URL is retained. There is no application storage or geolocation permission; opening or redirecting to a result navigates to Apple Maps, as before.

Unit and browser tests compare supported input formats against the original and cover each query mode. Clipboard permission, external Apple Maps behaviour, assistive technology and physical-device use are not verified by those tests. The `api` mode remains browser-executed HTML with a plain-text body after JavaScript runs, as in the original; it is not a server-side API.
