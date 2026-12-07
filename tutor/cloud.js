/* חיבור לענן (Firebase, מסלול חינמי): משחק כיתה בזמן אמת + זיכרון של כל תלמיד. כניסה אנונימית, בלי סיסמאות ובלי פרטים אישיים מלבד שם פרטי. */
window.Cloud = (() => {
  const B = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const ready = (async () => {
    if (!window.FB_CFG) return null;
    const [{ initializeApp }, { getAuth, signInAnonymously }, D] = await Promise.all([
      import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-database.js')]);
    const app = initializeApp(window.FB_CFG), auth = getAuth(app);
    await signInAnonymously(auth);
    const db = D.getDatabase(app), r = p => D.ref(db, p);
    return {
      uid: auth.currentUser.uid,
      get: async p => (await D.get(r(p))).val(),
      set: (p, v) => D.set(r(p), v),
      update: (p, v) => D.update(r(p), v),
      on: (p, cb) => D.onValue(r(p), s => cb(s.val())),
      off: p => D.off(r(p)),
      now: () => D.serverTimestamp()
    };
  })().catch(e => { console.error('cloud', e); return null; });
  const key = s => String(s || '').trim().replace(/[.#$\[\]\/]/g, '_').slice(0, 40);
  return { ready, key };
})();
