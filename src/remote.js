/* Account-backed storage.

   When the app is served with its API and you are signed in, the database holds
   your progress and this device is a cache. Every write goes up; every open
   pulls down. Sign in on a new machine and your record is simply there.

   When there is no backend (opened from disk, or on a static host) every call
   here fails fast and the app keeps working on localStorage alone. */

window.REMOTE = (function(){
const KEY  = () => (window.STORE && window.STORE.KEY) || 'aifz2027';
const MKEY = () => KEY() + ':srv';        // {version, marker, pending}

let available = null;                     // null = not probed yet
let user = null;

function meta(){
  try{ return JSON.parse(localStorage.getItem(MKEY()) || '{}'); }catch(e){ return {}; }
}
function setMeta(m){
  try{ localStorage.setItem(MKEY(), JSON.stringify(m)); }catch(e){}
}
function clearMeta(){ try{ localStorage.removeItem(MKEY()); }catch(e){} }

function deviceName(){
  const ua = navigator.userAgent || '';
  const os = /iPhone|iPad/.test(ua) ? 'iPhone/iPad'
           : /Android/.test(ua)     ? 'Android'
           : /Mac OS X/.test(ua)    ? 'Mac'
           : /Windows/.test(ua)     ? 'Windows'
           : /Linux/.test(ua)       ? 'Linux' : 'device';
  const br = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome'
           : /Safari\//.test(ua) ? 'Safari' : /Firefox\//.test(ua) ? 'Firefox' : 'browser';
  return os + ' · ' + br;
}

async function api(path, opts){
  const o = Object.assign({ credentials:'same-origin', headers:{} }, opts||{});
  o.headers = Object.assign({ 'x-aifz':'1' }, o.headers);
  if(o.body && typeof o.body !== 'string'){
    o.headers['content-type'] = 'application/json';
    o.body = JSON.stringify(o.body);
  }
  const res = await fetch(path, o);
  let body = null;
  try{ body = await res.json(); }catch(e){}
  return { ok: res.ok, status: res.status, body };
}

/* Is there a backend behind this page at all? One probe per load. */
async function probe(){
  if(available !== null) return available;
  try{
    const r = await api('/api/health');
    available = !!(r.ok && r.body && r.body.ok);
    if(available) available = { signIn: !!r.body.signIn,
      database: !!r.body.database, dbReady: !!r.body.dbReady, dbError: r.body.dbError || null,
      deviceSignIn: !!r.body.deviceSignIn,
      /* the model relay is not reachable from the app's own address (src/apishim.js sends only account calls), so the app calls providers directly */
      llm: isApp() ? null : (r.body.llm || null) };
  }catch(e){ available = false; }
  return available;
}

async function me(){
  const a = await probe();
  if(!a) return null;
  try{
    const r = await api('/api/me');
    user = (r.ok && r.body && r.body.user) ? r.body.user : null;
    return user;
  }catch(e){ return null; }
}

const loginUrl = () => '/api/auth/login';

/* Device sign-in, for the Android app (api/_lib/device.js). GitHub will not show
   its sign-in page inside an app, so the app asks for a short code, you approve
   it at github.com/login/device in the phone's browser, and the app is told. The
   session token it gets back is kept here; src/apishim.js sends it with every
   account call. In a browser there is none of this: the ordinary sign-in is used. */
const TOKEN = 'aifz.token';
const isApp = () => !!window.AIFZ_API;
function setToken(t){
  try{ if(t) localStorage.setItem(TOKEN, t); else localStorage.removeItem(TOKEN); }catch(e){}
}
async function deviceStart(){
  let r;
  try{ r = await api('/api/auth/login', {method:'POST', body:{step:'start'}}); }
  catch(e){ throw new Error('unreachable'); }
  if(!r.ok || !r.body || !r.body.device_code){
    const b = r.body || {};
    throw new Error(r.status === 501 || r.status === 503 ? 'not_configured'
      : b.error === 'github_refused' ? 'github_refused:' + (b.detail || '')
      : 'start_failed:' + r.status);
  }
  return r.body;                         // {device_code, user_code, verification_uri, expires_in, interval}
}
async function devicePoll(deviceCode){
  const r = await api('/api/auth/login', {method:'POST', body:{step:'poll', device_code:deviceCode}});
  const b = r.body || {};
  if(b.status === 'ok' && b.token){ setToken(b.token); user = b.user || null; clearMeta(); return {status:'ok'}; }
  if(r.ok && b.status) return b;         // pending, slow_down, expired, denied
  return {status:'error', error: b.error || r.status};
}

/* remove the account and everything the server holds for it */
async function deleteAccount(){
  try{ const r=await api('/api/me', {method:'DELETE'}); if(!r.ok) return false; }catch(e){ return false; }
  setToken(null); clearMeta(); user=null; return true;
}
async function logout(){
  try{ await api('/api/auth/logout', {method:'POST'}); }catch(e){}
  setToken(null);
  clearMeta(); user = null;
}

async function pull(){
  const r = await api('/api/state');
  if(r.status === 401) return {signedOut:true};
  if(!r.ok) throw new Error('load failed (' + r.status + ')');
  return r.body;                          // {version, updatedAt, data}
}

/* Writes carry the version they were based on, so a device that has been idle
   cannot overwrite newer work from another one — the server refuses and returns
   its copy instead. */
async function push(data, baseVersion){
  const r = await api('/api/state', {method:'PUT',
    body:{ baseVersion, data, device: deviceName() }});
  if(r.status === 401) return {signedOut:true};
  if(r.status === 409) return {conflict:true, server:r.body};
  if(r.status === 413) return {tooLarge:true};
  if(!r.ok) throw new Error('save failed (' + r.status + ')');
  return {version:r.body.version, updatedAt:r.body.updatedAt};
}

async function history(){
  const r = await api('/api/history');
  return r.ok && r.body ? (r.body.versions || []) : [];
}
async function restore(version){
  const r = await api('/api/restore', {method:'POST', body:{version}});
  if(!r.ok) throw new Error('restore failed (' + r.status + ')');
  return r.body;
}

return { probe, me, logout, deleteAccount, loginUrl, isApp, deviceStart, devicePoll, pull, push, history, restore,
         meta, setMeta, clearMeta, deviceName,
         get user(){ return user; },
         get available(){ return available; } };
})();
