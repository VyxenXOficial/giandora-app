/* Conexión con Firebase: inicio de sesión de la tienda + datos compartidos en tiempo real.
   La app (index.html) habla con esto a través de window.Cloud. */
import { initializeApp } from './lib/firebase/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, connectAuthEmulator,
         createUserWithEmailAndPassword, updatePassword, reauthenticateWithCredential, EmailAuthProvider }
  from './lib/firebase/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, memoryLocalCache,
         collection, doc, onSnapshot, writeBatch, setDoc, deleteDoc, query, where, getDocFromServer, updateDoc, serverTimestamp,
         connectFirestoreEmulator }
  from './lib/firebase/firebase-firestore.js';

const ROOT_EMAIL = 'admin@giandora.app';      // cuenta ADMIN principal
const OLD_EMAIL = 'refugio@giandora.app';     // cuenta general de antes; deja de servir al publicar las reglas nuevas
const BASE = ['tiendas', 'refugio'];          // todo vive en tiendas/refugio/{lots|hist|custom|log|presence|users|logins}
/* 'León' y 'leon' son el mismo usuario */
const slug = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

// ?emu=1 → usa el Firebase de práctica en esta PC (para pruebas, nunca toca los datos reales)
const emu = new URLSearchParams(location.search).has('emu');
const config = emu ? { apiKey: 'demo', projectId: 'demo-giandora', authDomain: 'localhost', appId: 'demo' }
                   : window.FIREBASE_CONFIG;

const app = initializeApp(config);
const auth = getAuth(app);
let db;
try {
  db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
} catch (e) {   // navegador sin almacenamiento persistente: funciona igual, solo sin modo sin conexión
  db = initializeFirestore(app, { localCache: memoryLocalCache() });
}
if (emu) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

const col = name => collection(db, ...BASE, name);
let unsubs = [], unProfile = null, joining = false;

const Cloud = {
  emu,
  user: null,          // sesión lista (con perfil ya revisado)
  profile: null,       // {name, role:'admin'|'equipo', root, old}
  message: '',         // aviso para la pantalla de entrada
  slug,
  get isAdmin() { return !!this.profile && this.profile.role === 'admin'; },

  /* Cada nombre tiene su propia cuenta y contraseña */
  async login(name, pw) {
    const s = slug(name); let email;
    this.message = '';
    if (s === 'admin') email = ROOT_EMAIL;
    else try {
      const d = await getDocFromServer(doc(db, ...BASE, 'logins', s || '-'));
      if (!d.exists()) throw Object.assign(new Error('sin usuario'), { code: 'app/no-user' });
      email = d.data().email;
    } catch (e) {
      if (e.code !== 'permission-denied') throw e;
      email = OLD_EMAIL;      // reglas viejas todavía puestas: se entra como antes
    }
    return signInWithEmailAndPassword(auth, email, pw);
  },
  logout: () => signOut(auth),
  kick(msg) { this.message = msg; return signOut(auth); },

  async changePassword(oldPw, newPw) {
    const u = auth.currentUser;
    await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, oldPw));
    await updatePassword(u, newPw);
  },

  /* Invitación: un link con un código secreto imposible de adivinar. La persona lo abre y pone su propia
     contraseña; el administrador nunca la ve. oldUid: cuenta que se apaga si es para restablecer. */
  async createInvite({ name, role, kind, oldUid = '' }, by) {
    const t = [...crypto.getRandomValues(new Uint8Array(20))].map(b => b.toString(16).padStart(2, '0')).join('');
    await setDoc(doc(db, ...BASE, 'invites', t), { id: t, name, slug: slug(name), role, kind, oldUid,
      used: false, exp: Date.now() + 7 * 864e5, at: new Date().toISOString(), by });
    return t;
  },
  async invite(t) {
    if (!/^[0-9a-f]{40}$/.test(t)) return null;
    const d = await getDocFromServer(doc(db, ...BASE, 'invites', t));
    return d.exists() && !d.data().used && d.data().exp > Date.now() ? d.data() : null;
  },
  async join(inv, pw) {
    joining = true;
    try {
      /* si había otra cuenta abierta en este aparato, primero se cierra por completo */
      if (auth.currentUser) { await signOut(auth); attach(null); }
      let cred, email;
      for (let v = 1; !cred; v++) {
        email = `${inv.slug}${v > 1 ? '.' + v : ''}@giandora.app`;
        try { cred = await createUserWithEmailAndPassword(auth, email, pw); }
        catch (e) { if (e.code !== 'auth/email-already-in-use' || v >= 30) throw e; }
      }
      const u = cred.user, b = writeBatch(db), at = n => doc(db, ...BASE, ...n);
      try {
        b.set(at(['users', u.uid]), { id: u.uid, name: inv.name, slug: inv.slug, role: inv.role, kind: inv.kind, active: true, at: new Date().toISOString(), by: inv.by, invite: inv.id });
        b.update(at(['invites', inv.id]), { used: true, usedBy: u.uid });
        b.set(at(['logins', inv.slug]), { email });
        if (inv.oldUid) b.update(at(['users', inv.oldUid]), { active: false, replaced: true, replacedBy: u.uid });
        await b.commit();
      } catch (e) { await u.delete().catch(() => {}); throw e; }
      joining = false; attach(u);
    } finally { joining = false; }
  },
  /* Deja un aviso en el Panel. true = avisado, false = no existe ese usuario */
  async askReset(name) {
    const s = slug(name) || '-';
    if (!(await getDocFromServer(doc(db, ...BASE, 'logins', s))).exists()) return false;
    try { await setDoc(doc(db, ...BASE, 'solicitudes', s), { id: s, at: serverTimestamp() }); }
    catch (e) { if (e.code !== 'permission-denied') throw e; }   // ya había un aviso pendiente
    return true;
  },
  updateUser: (uid, patch) => updateDoc(doc(db, ...BASE, 'users', uid), patch),

  /* Escucha una colección. cb(docs, {fromCache, pending}) */
  listen(name, cb, onErr) {
    const un = onSnapshot(col(name), { includeMetadataChanges: true }, snap => {
      cb(snap.docs.map(d => d.data()), { fromCache: snap.metadata.fromCache, pending: snap.metadata.hasPendingWrites });
    }, onErr);
    unsubs.push(un);
  },
  /* Escucha solo los documentos con campo >= desde (p. ej. bitácora de los últimos días) */
  listenSince(name, field, since, cb, onErr) {
    const un = onSnapshot(query(col(name), where(field, '>=', since)), snap => cb(snap.docs.map(d => d.data())), onErr);
    unsubs.push(un); return un;
  },
  set: (name, id, data) => setDoc(doc(db, ...BASE, name, id), data),
  del: (name, id) => deleteDoc(doc(db, ...BASE, name, id)),
  stopAll() { unsubs.forEach(u => u()); unsubs = []; },

  /* ops: [['set', id, data] | ['del', id]] — en lotes de 400 */
  async write(name, ops) {
    for (let i = 0; i < ops.length; i += 400) {
      const b = writeBatch(db);
      for (const [op, id, data] of ops.slice(i, i + 400)) {
        const ref = doc(db, ...BASE, name, id);
        if (op === 'set') b.set(ref, data); else b.delete(ref);
      }
      await b.commit();
    }
  },
};

const emit = () => window.dispatchEvent(new CustomEvent('cloud-auth', { detail: Cloud.user }));
function ready(u, profile) {
  const p = Cloud.profile;
  if (Cloud.user && p && p.name === profile.name && p.role === profile.role) return;   // nada importante cambió
  Cloud.stopAll(); Cloud.user = u; Cloud.profile = profile; emit();
}
function attach(u) {
  if (unProfile) { unProfile(); unProfile = null; }
  Cloud.stopAll(); Cloud.user = null; Cloud.profile = null;
  if (!u) return emit();
  if (u.email === ROOT_EMAIL) return ready(u, { name: 'ADMIN', role: 'admin', root: true });
  if (u.email === OLD_EMAIL) return ready(u, { name: '', role: 'equipo', old: true });
  /* el perfil se vigila en vivo: si un administrador lo desactiva, la app se cierra en ese momento */
  unProfile = onSnapshot(doc(db, ...BASE, 'users', u.uid), { includeMetadataChanges: true }, s => {
    const d = s.data();
    if (!d && s.metadata.fromCache) return;
    if (!d || !d.active) return Cloud.kick(d && d.replaced ? 'Tu contraseña cambió. Entra con la nueva.' : 'Este usuario está desactivado. Habla con el administrador.');
    ready(u, d);
  }, () => Cloud.kick('No se pudo abrir tu usuario. Habla con el administrador.'));
}
onAuthStateChanged(auth, u => { if (!joining) attach(u); });

window.Cloud = Cloud;
window.dispatchEvent(new Event('cloud-loaded'));
