// Redirects every non-canonical host/protocol (www., http://) to https://touchscreentester.com
// with a permanent 301, then hands the request to the static assets.
const CANONICAL_HOST = 'touchscreentester.com';

export default {
	async fetch(request, env) {
		const url = new URL(request.url);

		if (url.hostname !== CANONICAL_HOST || url.protocol !== 'https:') {
			// Leave local/preview hosts (localhost, *.workers.dev) alone.
			if (url.hostname.endsWith(CANONICAL_HOST)) {
				url.hostname = CANONICAL_HOST;
				url.protocol = 'https:';
				url.port = '';
				return Response.redirect(url.toString(), 301);
			}
		}

		return env.ASSETS.fetch(request);
	},
};
