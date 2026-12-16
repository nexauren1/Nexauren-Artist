import { firebaseConfig } from "./firebase-config.js";
import { getApps, initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAnalytics, isSupported, logEvent } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-analytics.js";

let analytics = null;

function track(name, parameters = {}) {
  if (!analytics || typeof name !== "string" || !name) return;
  try {
    logEvent(analytics, name, parameters);
  } catch (error) {
    console.debug("Analytics event was not recorded:", error?.message || error);
  }
}

async function startAnalytics() {
  if (!firebaseConfig?.measurementId || !firebaseConfig?.apiKey || !firebaseConfig?.appId) return;
  try {
    if (!(await isSupported())) return;
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    analytics = getAnalytics(app);
    window.NEXAUREN_ANALYTICS = { get enabled() { return Boolean(analytics); }, track };
    track("tool_open", { tool_name: document.body?.dataset?.page || "site" });
    window.dispatchEvent(new CustomEvent("nexauren:analytics-ready"));
  } catch (error) {
    console.info("Analytics is unavailable in this browser:", error?.message || error);
  }
}

void startAnalytics();
