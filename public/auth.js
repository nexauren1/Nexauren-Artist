import { firebaseConfig } from "./firebase-config.js";
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  setPersistence,
  indexedDBLocalPersistence,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const lang = document.documentElement.lang || "en";
const pt = lang === "pt";
const words = pt ? {
  account:"Conta", signedIn:"Sessão iniciada", signedOut:"Entra para guardar o teu trabalho na nuvem.",
  google:"Continuar com Google", email:"E-mail", password:"Palavra-passe",
  signIn:"Entrar", create:"Criar conta", signOut:"Terminar sessão",
  close:"Fechar", setup:"A autenticação ainda não está configurada. O administrador deve preencher os dados Web do Firebase e ativar Google e E-mail/Palavra-passe.",
  ready:"A tua conta está ligada. Letras, eventos e alinhamentos são guardados na tua conta.",
  popup:"O início de sessão foi bloqueado pelo navegador. Tenta novamente.",
  invalid:"Não foi possível iniciar sessão. Verifica os dados e tenta novamente.",
  required:"Indica o e-mail e a palavra-passe.",
  working:"A processar…", error:"Não foi possível concluir a operação."
} : {
  account:"Account", signedIn:"Signed in", signedOut:"Sign in to save your work in the cloud.",
  google:"Continue with Google", email:"Email", password:"Password",
  signIn:"Sign in", create:"Create account", signOut:"Sign out",
  close:"Close", setup:"Authentication is not configured yet. Add the Firebase Web app settings and enable Google and Email/Password sign-in.",
  ready:"Your account is connected. Lyrics, events and setlists are saved to your account.",
  popup:"The browser blocked the sign-in window. Please try again.",
  invalid:"Could not sign in. Check your details and try again.",
  required:"Enter an email address and password.",
  working:"Working…", error:"The operation could not be completed."
};

const isConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId &&
  !Object.values(firebaseConfig).some((value) => String(value).startsWith("REPLACE_"))
);

let auth = null;
let currentUser = null;
let readyResolve;
const ready = new Promise((resolve) => { readyResolve = resolve; });

const api = {
  configured: isConfigured,
  ready,
  get currentUser() { return currentUser; },
  async getIdToken(forceRefresh = false) {
    if (!auth || !auth.currentUser) throw new Error("sign_in_required");
    return auth.currentUser.getIdToken(forceRefresh);
  },
  async signOut() {
    if (auth) await firebaseSignOut(auth);
  }
};
window.NEXAUREN_AUTH = api;

function dispatchAuthState() {
  const detail = { configured: isConfigured, user: currentUser };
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
  header.append(button);

  const dialog = document.createElement("dialog");
  dialog.className = "account-dialog";
  dialog.setAttribute("aria-labelledby", "account-dialog-title");
  dialog.innerHTML = `
    <div class="account-dialog-content">
      <div class="account-dialog-head">
        <div><span class="eyebrow">NEXAUREN / ACCOUNT</span><h2 id="account-dialog-title">${words.account}</h2></div>
        <button class="quiet-button" type="button" data-account-close aria-label="${words.close}">×</button>
      </div>
      <p class="account-dialog-message" id="account-dialog-message">${words.signedOut}</p>
      <button class="button button-primary account-google" type="button" id="account-google">${words.google}</button>
      <div class="account-divider"><span>OR</span></div>
      <form id="account-email-form">
        <label class="form-field"><span>${words.email}</span><input id="account-email" type="email" autocomplete="email" required maxlength="254"></label>
        <label class="form-field"><span>${words.password}</span><input id="account-password" type="password" autocomplete="current-password" minlength="6" required maxlength="128"></label>
        <div class="account-form-actions">
          <button class="button button-primary" type="submit" id="account-sign-in">${words.signIn}</button>
          <button class="button button-ghost" type="button" id="account-create">${words.create}</button>
        </div>
      </form>
      <button class="button button-ghost account-sign-out" type="button" id="account-sign-out" hidden>${words.signOut}</button>
      <p class="tool-feedback account-feedback" id="account-feedback" role="status" aria-live="polite"></p>
    </div>`;
  document.body.append(dialog);

  const feedback = dialog.querySelector("#account-feedback");
  const message = dialog.querySelector("#account-dialog-message");
  const email = dialog.querySelector("#account-email");
  const password = dialog.querySelector("#account-password");
  const form = dialog.querySelector("#account-email-form");
  const google = dialog.querySelector("#account-google");
  const signIn = dialog.querySelector("#account-sign-in");
  const create = dialog.querySelector("#account-create");
  const signOut = dialog.querySelector("#account-sign-out");

  function status(value) { feedback.textContent = value || ""; }
  function showError(error) {
    const code = error?.code || "";
    if (code === "auth/popup-blocked" || code === "auth/cancelled-popup-request") status(words.popup);
    else if (code === "auth/invalid-credential" || code === "auth/invalid-email" || code === "auth/wrong-password" || code === "auth/user-not-found") status(words.invalid);
    else status(error?.message || words.error);
  }
  function setBusy(value) {
    google.disabled = value || !isConfigured;
    signIn.disabled = value || !isConfigured;
    create.disabled = value || !isConfigured;
  }
  function renderUser(user) {
    const connected = Boolean(user);
    button.textContent = connected ? (user.displayName || user.email || words.account) : words.account;
    button.title = connected ? (user.email || words.signedIn) : words.signedOut;
    message.textContent = connected ? (user.email || user.displayName || words.ready) : words.signedOut;
    form.hidden = connected || !isConfigured;
    google.hidden = connected || !isConfigured;
    signOut.hidden = !connected;
    if (!isConfigured) {
      message.textContent = words.setup;
      form.hidden = true;
      google.hidden = true;
      signOut.hidden = true;
    }
  }

  button.addEventListener("click", () => dialog.showModal());
  dialog.querySelector("[data-account-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  google.addEventListener("click", async () => {
    if (!auth) return;
    status(words.working); setBusy(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      status(words.ready);
    } catch (error) {
      if (error?.code === "auth/popup-blocked" || error?.code === "auth/operation-not-supported-in-this-environment") {
        try { await signInWithRedirect(auth, new GoogleAuthProvider()); }
        catch (redirectError) { showError(redirectError); }
      } else showError(error);
    } finally { setBusy(false); }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!auth) return;
    const address = email.value.trim();
    const secret = password.value;
    if (!address || !secret) { status(words.required); return; }
    status(words.working); setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, address, secret);
      password.value = "";
      status(words.ready);
    } catch (error) { showError(error); }
    finally { setBusy(false); }
  });

  create.addEventListener("click", async () => {
    if (!auth) return;
    const address = email.value.trim();
    const secret = password.value;
    if (!address || !secret) { status(words.required); return; }
    status(words.working); setBusy(true);
    try {
      await createUserWithEmailAndPassword(auth, address, secret);
      password.value = "";
      status(words.ready);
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

if (!isConfigured) {
  dispatchAuthState();
} else {
  try {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    await setPersistence(auth, indexedDBLocalPersistence);
    await getRedirectResult(auth);
    onAuthStateChanged(auth, (user) => {
      currentUser = user || null;
      api.configured = true;
      document.getElementById("nexauren-account-button")?.removeAttribute("disabled");
      api.renderUser?.(currentUser);
      dispatchAuthState();
    }, (error) => {
      console.error("Firebase authentication state failed:", error);
      dispatchAuthState();
    });
  } catch (error) {
    console.error("Firebase authentication could not start:", error);
    api.configured = false;
    dispatchAuthState();
  }
}
