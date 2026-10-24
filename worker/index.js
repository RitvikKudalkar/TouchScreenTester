// Sends every non-canonical URL to its canonical form with a single permanent 301:
// https, no www., no trailing slash and no .html extension. Everything else is handed
// to the static assets.
const CANONICAL_HOST = 'touchscreentester.com';

// Former device test pages, now guides. Permanent redirects preserve existing links and rankings.
const REDIRECTS = {
	'/phone-touch-screen-test': '/guides/how-to-test-phone-touch-screen',
	'/iphone-touch-screen-test': '/guides/how-to-test-iphone-touch-screen',
	'/android-touch-screen-test': '/guides/how-to-test-android-touch-screen',
	'/touchscreen-test-laptop': '/guides/how-to-test-laptop-touchscreen',
};

/** "/page/", "/page.html" and "/index.html" become "/page" and "/". */
function canonicalPath(pathname) {
	let path = pathname.replace(/\/+$/, '').replace(/\.html$/, '');
	if (path === '/index' || path === '') path = '/';
	else path = path.replace(/\/index$/, '');
	return REDIRECTS[path] ?? path;
}

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		const target = new URL(url);

		// Leave local/preview hosts (localhost, *.workers.dev) on their own host.
		if (url.hostname.endsWith(CANONICAL_HOST)) {
			target.hostname = CANONICAL_HOST;
			target.protocol = 'https:';
			target.port = '';
		}
		target.pathname = canonicalPath(url.pathname);

		// Without this, the assets layer answers /page/ and /page.html with a temporary 307.
		if (target.href !== url.href) {
			return Response.redirect(target.toString(), 301);
		}

		return env.ASSETS.fetch(request);
	},
};
