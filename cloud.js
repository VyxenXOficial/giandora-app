/* Conexión con Firebase: inicio de sesión de la tienda + datos compartidos en tiempo real.
   La app (index.html) habla con esto a través de window.Cloud. */
import { initializeApp, deleteApp } from './lib/firebase/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, connectAuthEmulator, initializeAuth,
         inMemoryPersistence, createUserWithEmailAndPassword, updatePassword, reauthenticateWithCredential, EmailAuthProvider }
  from './lib/firebase/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, memoryLocalCache,
         collection, doc, onSnapshot, writeBatch, setDoc, deleteDoc, query, where, getDocs, getDocFromServer, updateDoc,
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
let unsubs = [], unProfile = null;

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

  /* Crea el usuario de una persona (o le da una cuenta nueva si olvidó su contraseña).
     Se hace en una conexión aparte para no cerrar la sesión del administrador. */
  async createUser(name, role, pw, by) {
    const s = slug(name), alta = initializeApp(config, 'alta' + Date.now());
    try {
      const a = initializeAuth(alta, { persistence: inMemoryPersistence });
      if (emu) connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true });
      let cred, email;
      for (let v = 1; !cred; v++) {
        email = `${s}${v > 1 ? '.' + v : ''}@giandora.app`;
        try { cred = await createUserWithEmailAndPassword(a, email, pw); }
        catch (e) { if (e.code !== 'auth/email-already-in-use' || v >= 30) throw e; }
      }
      const uid = cred.user.uid, old = await getDocs(query(col('users'), where('slug', '==', s)));
      const b = writeBatch(db);
      old.forEach(d => b.update(d.ref, { active: false, replaced: true }));
      b.set(doc(db, ...BASE, 'users', uid), { id: uid, name, slug: s, role, active: true, at: new Date().toISOString(), by });
      b.set(doc(db, ...BASE, 'logins', s), { email });
      await b.commit();
    } finally { deleteApp(alta).catch(() => {}); }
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
onAuthStateChanged(auth, u => {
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
});

window.Cloud = Cloud;
window.dispatchEvent(new Event('cloud-loaded'));
