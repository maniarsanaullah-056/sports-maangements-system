export function localOriginRedirect({ host, url, method, environment }) {
  if (environment !== "development" || host !== "127.0.0.1:3000" || !["GET", "HEAD"].includes(method)) {
    return null;
  }
  const target = new URL(url);
  target.protocol = "http:";
  target.hostname = "localhost";
  target.port = "3000";
  return target;
}
