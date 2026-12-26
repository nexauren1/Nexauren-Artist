import { firebaseConfig } from "./firebase-config.js";

let analytics = null;
let logEvent = () => {};
const pendingEvents = [];

function track(name, parameters = {}) {
  if (typeof name !== "string" || !name) return;
  if (!analytics) {
    if (pendingEvents.length < 50) pendingEvents.push([name, parameters]);
    return;
  }
  try {
    logEvent(analytics, name, parameters);
  } catch (error) {
    console.debug("Analytics event was not recorded:", error?.message || error);
  }
}

// Keep this API available immediately. Early interactions can queue events
// without importing analytics libraries during the critical page-load path.
window.NEXAUREN_ANALYTICS = {
  get enabled() { return Boolean(analytics); },
  track
};

async function startAnalytics() {
  if (!firebaseConfig?.measurementId || !firebaseConfig?.apiKey || !firebaseConfig?.appId) return;
  try {
    const [appModule, analyticsModule] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/13.5.0/firebase-analytics.js")
    ]);
    if (!(await analyticsModule.isSupported())) return;
    const app = appModule.getApps().length
      ? appModule.getApps()[0]
      : appModule.initializeApp(firebaseConfig);
    analytics = analyticsModule.getAnalytics(app);
    logEvent = analyticsModule.logEvent;
    for (const [name, parameters] of pendingEvents.splice(0)) {
      track(name, parameters);
    }
    track("tool_open", { tool_name: document.body?.dataset?.page || "site" });
    window.dispatchEvent(new CustomEvent("nexauren:analytics-ready"));
  } catch (error) {
    console.info("Analytics is unavailable in this browser:", error?.message || error);
  }
}

function scheduleAnalytics() {
  const start = () => { void startAnalytics(); };
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(start, { timeout: 4000 });
  } else {
    window.setTimeout(start, 1800);
  }
}

if (document.readyState === "complete") {
  scheduleAnalytics();
} else {
  window.addEventListener("load", scheduleAnalytics, { once: true });
}
