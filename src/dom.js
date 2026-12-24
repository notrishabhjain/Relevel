/* The page-building helper most modules share.
     DOM.h(tag, attributes, children)
   An attribute that is null or false is left out; 'on…' adds a listener,
   'html' and 'text' set the content. Children that are empty are skipped. */
window.DOM = {
  h(t, a, c) {
    const e = document.createElement(t);
    if (a) for (const k in a) {
      if (k === 'html') e.innerHTML = a[k]; else if (k === 'text') e.textContent = a[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]);
      else if (a[k] != null && a[k] !== false) e.setAttribute(k, a[k]);
    }
    if (c) (Array.isArray(c) ? c : [c]).forEach(x => { if (x) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
    return e;
  }
};
