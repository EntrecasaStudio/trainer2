// Firebase initialization — CDN imports (no bundler)

let app = null;
let _auth = null;
let _db = null;
let _googleProvider = null;
let _isConfigured = false;
let _authHelpers = null;
let _transporte = 'sin iniciar';

const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyC72hE9OkVdmnt5TuhtNamrfq8DY3bdIlM',
  authDomain: 'entrecasa-treiner.firebaseapp.com',
  projectId: 'entrecasa-treiner',
  storageBucket: 'entrecasa-treiner.firebasestorage.app',
  messagingSenderId: '398542503159',
  appId: '1:398542503159:web:408be61789b3e3938027f2',
};

const CDN = 'https://www.gstatic.com/firebasejs/10.8.0';

export async function initFirebase() {
  if (app) return _isConfigured;

  try {
    const { initializeApp } = await import(`${CDN}/firebase-app.js`);
    const authMod = await import(`${CDN}/firebase-auth.js`);
    const firestoreMod = await import(`${CDN}/firebase-firestore.js`);

    app = initializeApp(FIREBASE_CONFIG);
    _auth = authMod.getAuth(app);

    // getFirestore() a secas abre un canal en streaming (WebChannel) y deja
    // que el SDK detecte solo si le conviene cambiar a long polling. Esa
    // deteccion falla en algunos iPhone —Private Relay, un bloqueador, la
    // suspension del PWA en segundo plano— y cuando falla el SDK no avisa:
    // se declara offline y cualquier lectura muere con "Failed to get
    // document because the client is offline", con el WiFi andando.
    //
    // Es exactamente lo que le pasaba al iPhone y no al iPad, en la misma
    // red. Forzar long polling saca el canal en streaming del medio: son
    // pedidos HTTP comunes, que es lo que sobrevive a cualquier intermediario.
    // Cuesta algo de latencia en los avisos en vivo; en una app donde los dos
    // dispositivos casi nunca se usan a la vez, es un precio barato al lado de
    // un telefono que no sincroniza nunca.
    // Con red: si initializeFirestore no estuviera o fallara, caer en
    // getFirestore() en vez de voltear todo el init. Quedarse sin Firebase
    // entero por esto seria peor que el problema: la app se iria a modo
    // offline sin decirlo, en los dos dispositivos.
    try {
      _db = firestoreMod.initializeFirestore(app, { experimentalForceLongPolling: true });
      _transporte = 'long polling (forzado)';
    } catch (e) {
      console.warn('[Firebase] No se pudo forzar long polling, usando el canal por defecto:', e.message);
      _db = firestoreMod.getFirestore(app);
      _transporte = 'canal por defecto — falló forzar long polling';
    }
    _googleProvider = new authMod.GoogleAuthProvider();
    _isConfigured = true;

    _authHelpers = authMod;

    // Check for redirect result (from signInWithRedirect) — timeout after 3s
    try {
      await Promise.race([
        authMod.getRedirectResult(_auth),
        new Promise(resolve => setTimeout(resolve, 3000)),
      ]);
    } catch (e) {
      // Ignore — only matters if redirect login was in progress
    }

    console.log('[Firebase] Initialized');
    return true;
  } catch (e) {
    console.warn('[Firebase] Init failed, running offline-only', e);
    return false;
  }
}

export function getDb() { return _db; }
export function getFirebaseAuth() { return _auth; }
export function isConfigured() { return _isConfigured; }

// Que transporte quedo usando Firestore. Lo muestra el diagnostico: si el
// telefono vuelve a decir "client is offline", lo primero es saber si el
// long polling se aplico o si el SDK siguio con el canal en streaming.
export function getTransporteFirestore() { return _transporte; }

export function getCurrentUser() {
  return _auth?.currentUser || null;
}

export async function loginWithGoogle({ volverSiCierra = true } = {}) {
  if (!_auth || !_googleProvider || !_authHelpers) {
    throw new Error('Firebase not configured');
  }
  _googleProvider.setCustomParameters({ prompt: 'select_account' });

  // Try popup first, fall back to redirect (for mobile PWA / iframe)
  try {
    return await _authHelpers.signInWithPopup(_auth, _googleProvider);
  } catch (e) {
    if (e.code === 'auth/popup-blocked' || (volverSiCierra && e.code === 'auth/popup-closed-by-user')) {
      console.log('[Auth] Popup blocked, falling back to redirect');
      return _authHelpers.signInWithRedirect(_auth, _googleProvider);
    }
    throw e;
  }
}

export async function logout() {
  if (!_auth || !_authHelpers) return;
  return _authHelpers.signOut(_auth);
}

export function onAuth(callback) {
  if (!_auth || !_authHelpers) {
    setTimeout(() => callback(null), 0);
    return () => {};
  }
  return _authHelpers.onAuthStateChanged(_auth, callback);
}
