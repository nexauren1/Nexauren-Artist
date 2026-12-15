import { firebaseConfig } from "./firebase-config.js";
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, setPersistence, indexedDBLocalPersistence, browserLocalPersistence,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult,
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut as firebaseSignOut
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getAnalytics, isSupported, logEvent } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-analytics.js";

const lang = document.documentElement.lang || "en";
const pt = lang === "pt";
const words = pt ? {
  account:"Conta", signedOut:"Inicia sessão ou cria uma conta Nexauren.",
  localNote:"Os rascunhos e alinhamentos continuam guardados neste dispositivo.",
  google:"Continuar com Google", email:"E-mail", password:"Palavra-passe",
  signIn:"Entrar", create:"Criar conta", signOut:"Terminar sessão",
  reset:"Esqueci-me da palavra-passe", close:"Fechar", ready:"Sessão iniciada.",
  created:"Conta criada com sucesso.", resetSent:"Enviámos um link de recuperação para o teu e-mail.",
  popup:"A janela de início de sessão foi bloqueada. Tenta novamente.",
  invalid:"Não foi possível iniciar sessão. Verifica o e-mail e a palavra-passe.",
  required:"Indica um e-mail válido e uma palavra-passe com pelo menos 6 caracteres.",
  providerDisabled:"Este método ainda não está ativo. Ativa Google e E-mail/Palavra-passe nas opções de autenticação.",
  domainDenied:"Este domínio ainda não está autorizado. Adiciona artist.nexaurenstory.com aos domínios autorizados.",
  emailInUse:"Este e-mail já tem uma conta. Experimenta iniciar sessão.",
  weakPassword:"Escolhe uma palavra-passe com pelo menos 6 caracteres.",
  tooMany:"Demasiadas tentativas. Aguarda um pouco e tenta novamente.",
  network:"Sem ligação ao serviço de contas. Verifica a internet e tenta novamente.",
  userNotFound:"Não existe uma conta com este e-mail.",
  working:"A processar…", error:"Não foi possível concluir a operação."
} : {
  account:"Account", signedOut:"Sign in or create a Nexauren account.",
  localNote:"Your drafts and setlists remain saved on this device.",
  google:"Continue with Google", email:"Email", password:"Password",
  signIn:"Sign in", create:"Create account", signOut:"Sign out",
  reset:"Forgot password?", close:"Close", ready:"You are signed in.",
  created:"Your account has been created.", resetSent:"A password reset link has been sent to your email.",
  popup:"The sign-in window was blocked. Please try again.",
  invalid:"Could not sign in. Check your email and password.",
  required:"Enter a valid email and a password with at least 6 characters.",
  providerDisabled:"This sign-in method is not enabled yet. Enable Google and Email/Password in the authentication settings.",
  domainDenied:"This domain is not authorized yet. Add artist.nexaurenstory.com to the authorized domains.",
  emailInUse:"This email already has an account. Try signing in.",
  weakPassword:"Choose a password with at least 6 characters.",
  tooMany:"Too many attempts. Wait a moment and try again.",
  network:"The account service could not be reached. Check your internet connection.",
  userNotFound:"No account was found for this email.",
  working:"Working…", error:"The operation could not be completed."
};

const configured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId &&
  firebaseConfig.appId && !Object.values(firebaseConfig).some(value => String(value).startsWith("REPLACE_"))
);

let auth = null;
let currentUser = null;
let appReady = false;
let analyticsInstance = null;
let readyResolve;
const ready = new Promise(resolve => { readyResolve = resolve; });

function track(name, parameters = {}) {
  if (!analyticsInstance) return;
  try { logEvent(analyticsInstance, name, parameters); }
  catch (error) { console.debug("Analytics event was not recorded:", error?.message || error); }
}

const api = {
  configured,
  ready,
  get currentUser() { return currentUser; },
  get analyticsEnabled() { return Boolean(analyticsInstance); },
  async getIdToken(forceRefresh = false) {
    if (!auth?.currentUser) throw new Error("sign_in_required");
    return auth.currentUser.getIdToken(forceRefresh);
  },
  async signOut() {
    if (auth) await firebaseSignOut(auth);
  },
  track
};
window.NEXAUREN_AUTH = api;
window.NEXAUREN_ANALYTICS = { get enabled() { return Boolean(analyticsInstance); }, track };

function dispatchAuthState() {
  const detail = { configured: appReady, user: currentUser, analytics: Boolean(analyticsInstance) };
  window.dispatchEvent(new CustomEvent("nexauren:auth-state", { detail }));
  readyResolve(detail);
}

function createAccountDialog() {
  const header = document.querySelector(".header-actions");
  if (!header || document.getElementById("nexauren-account-button")) return;

  const button = document.createElement("button");
  button.type = "button";
  button.id = "nexauren-account-button";
  button.className = "account-header-button";
  button.textContent = words.account;
  button.setAttribute("aria-haspopup", "dialog");
  header.append(button);

  const dialog = document.createElement("dialog");
  dialog.className = "account-dialog";
  dialog.setAttribute("aria-labelledby", "account-dialog-title");
  dialog.innerHTML = [
    '<div class="account-dialog-content">',
    '<div class="account-dialog-head"><div><span class="eyebrow">NEXAUREN / ACCOUNT</span><h2 id="account-dialog-title">' + words.account + '</h2></div>',
    '<button class="quiet-button" type="button" data-account-close aria-label="' + words.close + '">×</button></div>',
    '<p class="account-dialog-message" id="account-dialog-message">' + words.signedOut + '</p>',
    '<button class="button button-primary account-google" type="button" id="account-google">' + words.google + '</button>',
    '<div class="account-divider"><span>OR</span></div>',
    '<form id="account-email-form">',
    '<label class="form-field"><span>' + words.email + '</span><input id="account-email" type="email" autocomplete="email" required maxlength="254"></label>',
    '<label class="form-field"><span>' + words.password + '</span><input id="account-password" type="password" autocomplete="current-password" minlength="6" required maxlength="128"></label>',
    '<div class="account-form-actions"><button class="button button-primary" type="submit" id="account-sign-in">' + words.signIn + '</button>',
    '<button class="button button-ghost" type="button" id="account-create">' + words.create + '</button></div>',
    '<button class="account-reset-button" type="button" id="account-reset">' + words.reset + '</button></form>',
    '<p class="account-local-note">' + words.localNote + '</p>',
    '<button class="button button-ghost account-sign-out" type="button" id="account-sign-out" hidden>' + words.signOut + '</button>',
    '<p class="tool-feedback account-feedback" id="account-feedback" role="status" aria-live="polite"></p></div>'
  ].join("");
  document.body.append(dialog);

  const feedback = dialog.querySelector("#account-feedback");
  const message = dialog.querySelector("#account-dialog-message");
  const email = dialog.querySelector("#account-email");
  const password = dialog.querySelector("#account-password");
  const form = dialog.querySelector("#account-email-form");
  const google = dialog.querySelector("#account-google");
  const signIn = dialog.querySelector("#account-sign-in");
  const create = dialog.querySelector("#account-create");
  const reset = dialog.querySelector("#account-reset");
  const signOut = dialog.querySelector("#account-sign-out");

  function status(value, kind = "") {
    feedback.textContent = value || "";
    feedback.dataset.state = kind;
  }
  function showError(error) {
    const code = error?.code || "";
    const messages = {
      "auth/popup-blocked": words.popup,
      "auth/cancelled-popup-request": words.popup,
      "auth/invalid-credential": words.invalid,
      "auth/invalid-email": words.invalid,
      "auth/wrong-password": words.invalid,
      "auth/user-not-found": words.userNotFound,
      "auth/email-already-in-use": words.emailInUse,
      "auth/weak-password": words.weakPassword,
      "auth/too-many-requests": words.tooMany,
      "auth/network-request-failed": words.network,
      "auth/operation-not-allowed": words.providerDisabled,
      "auth/unauthorized-domain": words.domainDenied,
      "auth/account-exists-with-different-credential": words.emailInUse
    };
    status(messages[code] || words.error, "error");
  }
  function setBusy(value) {
    google.disabled = value || !appReady;
    signIn.disabled = value || !appReady;
    create.disabled = value || !appReady;
    reset.disabled = value || !appReady;
  }
  function renderUser(user) {
    const connected = Boolean(user);
    button.textContent = connected ? (user.displayName || user.email || words.account) : words.account;
    button.title = connected ? (user.email || words.ready) : words.signedOut;
    message.textContent = connected ? (user.email || user.displayName || words.ready) : words.signedOut;
    form.hidden = connected || !appReady;
    google.hidden = connected || !appReady;
    signOut.hidden = !connected;
    if (connected) status(words.ready, "success");
    if (!appReady) {
      message.textContent = words.error;
      form.hidden = true;
      google.hidden = true;
      signOut.hidden = true;
    }
  }

  button.addEventListener("click", () => {
    status("");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  });
  dialog.querySelector("[data-account-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

  google.addEventListener("click", async () => {
    if (!auth) return;
    status(words.working);
    setBusy(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      await signInWithPopup(auth, provider);
      track("login", { method: "google" });
      status(words.ready, "success");
    } catch (error) {
      if (error?.code === "auth/popup-blocked" || error?.code === "auth/operation-not-supported-in-this-environment") {
        try { await signInWithRedirect(auth, provider); }
        catch (redirectError) { showError(redirectError); }
      } else showError(error);
    } finally { setBusy(false); }
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!auth) return;
    const address = email.value.trim();
    const secret = password.value;
    if (!address || secret.length < 6) { status(words.required, "error"); return; }
    status(words.working);
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, address, secret);
      password.value = "";
      track("login", { method: "password" });
      status(words.ready, "success");
    } catch (error) { showError(error); }
    finally { setBusy(false); }
  });

  create.addEventListener("click", async () => {
    if (!auth) return;
    const address = email.value.trim();
    const secret = password.value;
    if (!address || secret.length < 6) { status(words.required, "error"); return; }
    status(words.working);
    setBusy(true);
    try {
      await createUserWithEmailAndPassword(auth, address, secret);
      password.value = "";
      track("sign_up", { method: "password" });
      status(words.created, "success");
    } catch (error) { showError(error); }
    finally { setBusy(false); }
  });

  reset.addEventListener("click", async () => {
    const address = email.value.trim();
    if (!address) { status(words.required, "error"); email.focus(); return; }
    status(words.working);
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, address);
      status(words.resetSent, "success");
    } catch (error) { showError(error); }
    finally { setBusy(false); }
  });

  signOut.addEventListener("click", async () => {
    try { await api.signOut(); status(words.signedOut); }
    catch (error) { showError(error); }
  });

  api.renderUser = renderUser;
  renderUser(currentUser);
}
createAccountDialog();

async function initializeAnalytics(app) {
  if (!firebaseConfig.measurementId) return;
  try {
    if (!(await isSupported())) return;
    analyticsInstance = getAnalytics(app);
    window.NEXAUREN_ANALYTICS = { enabled: true, track };
    const pageName = document.body.dataset.page || "site";
    track("tool_open", { tool_name: pageName });
    window.dispatchEvent(new CustomEvent("nexauren:analytics-ready"));
  } catch (error) {
    console.info("Analytics is unavailable in this browser:", error?.message || error);
  }
}

function showRedirectError(error) {
  if (!error) return;
  const code = error?.code || "";
  const text = code === "auth/unauthorized-domain" ? words.domainDenied :
    code === "auth/operation-not-allowed" ? words.providerDisabled : words.error;
  const feedback = document.getElementById("account-feedback");
  if (feedback) { feedback.textContent = text; feedback.dataset.state = "error"; }
}

if (!configured) {
  dispatchAuthState();
} else {
  try {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    appReady = true;
    api.configured = true;
    initializeAnalytics(app);
    try { await setPersistence(auth, indexedDBLocalPersistence); }
    catch { await setPersistence(auth, browserLocalPersistence); }
    try { await getRedirectResult(auth); }
    catch (error) { showRedirectError(error); }
    onAuthStateChanged(auth, user => {
      currentUser = user || null;
      api.renderUser?.(currentUser);
      dispatchAuthState();
    }, error => {
      console.error("Firebase authentication state failed:", error);
      dispatchAuthState();
    });
  } catch (error) {
    console.error("Firebase authentication could not start:", error);
    appReady = false;
    api.configured = false;
    dispatchAuthState();
  }
}
