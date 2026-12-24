/* The Android app serves the site from its own address and calls this server
   across origins, with a bearer token instead of a cookie. Only that one
   address is allowed, so no other website can read a signed-in response. */
export const APP_ORIGINS = ['https://appassets.androidplatform.net'];

/* Adds the CORS headers for an allowed origin. Returns true for a preflight
   (OPTIONS), which the caller answers with an empty 204. */
export function cors(req, res) {
  const o = req.headers.origin;
  if (o && APP_ORIGINS.includes(o)) {
    res.setHeader('access-control-allow-origin', o);
    res.setHeader('vary', 'Origin');
    res.setHeader('access-control-allow-headers', 'authorization, content-type, x-aifz');
    res.setHeader('access-control-allow-methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('access-control-max-age', '600');
  }
  if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return true; }
  return false;
}
