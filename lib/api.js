
const API = (process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:5100/api").replace(/\/$/, "");
export const urlPart = (value) => encodeURIComponent(value);
export const requestKey = () => globalThis.crypto.randomUUID();
let sessionPromise;
export async function api(path, {body, key, method, signal} = {}) {
  let response;
  try {
    response = await fetch(API + path, {
      credentials:"include", cache:"no-store", signal,
      method: method || (body === undefined ? "GET" : "POST"),
      headers: { ...(body === undefined ? {} : {"Content-Type":"application/json"}), ...(key ? {"Idempotency-Key":key} : {}) },
      ...(body === undefined ? {} : {body:JSON.stringify(body)})
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Cannot reach the backend. Check that it is running and its frontend origin matches this page.");
  }
  const result = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(result?.message || result?.error?.message || (typeof result?.error === "string" ? result.error : "Request failed (" + response.status + ")."));
    error.status = response.status;
    error.code = result?.code;
    throw error;
  }
  return result;
}
export function loadSession() {
  if (!sessionPromise) sessionPromise = api("/auth/me").finally(() => { sessionPromise = undefined; });
  return sessionPromise;
}
export function money(minor, currency = "PKR") {
  if (minor === null || minor === undefined || !Number.isFinite(Number(minor))) return "—";
  try { return new Intl.NumberFormat("en-PK", {style:"currency", currency}).format(Number(minor) / 100); }
  catch { return currency + " " + (Number(minor)/100).toFixed(2); }
}
export function dateTime(value, timezone) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(+date)) return "—";
  const options = {dateStyle:"medium",timeStyle:"short",...(timezone?{timeZone:timezone}:{})};
  try { return new Intl.DateTimeFormat("en-PK",options).format(date); }
  catch { return new Intl.DateTimeFormat("en-PK",{dateStyle:"medium",timeStyle:"short"}).format(date); }
}
export function todayIn(timezone) {
  let parts;
  try { parts = new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()); }
  catch { parts = new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()); }
  const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return [p.year,p.month,p.day].join("-");
}
