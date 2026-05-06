/**
 * Android WebAppBridge – injected as window.android by the native app.
 * All methods are synchronous from the JS side.
 */
interface AndroidBridge {
  /** Returns the current Firebase ID token, or null if not authenticated. */
  getIdToken(): string | null;

  /** Open a URL in the native browser or in-app browser. */
  openUrl(url: string): void;

  /** Navigate to the home harbour picker screen. */
  openHomeHarbor(): void;

  /** Open the native navigation settings editor. */
  editNavigationSettings(): void;

  /** Reload the WebView (triggers a fresh page load). */
  reloadWebView(): void;

  /** Navigate back (equivalent to pressing the Android back button). */
  goBack(): void;

  /** Send a structured message over the generic Android bridge channel. */
  postMessage(message: string): string;
}

declare global {
  interface Window {
    /** Injected by the Android WebAppBridge when running inside the Skippo app. */
    android?: AndroidBridge;
    /** Exposed by each web page so Android's BackHandler can close overlays. */
    appBridge?: { backButtonPressed?: () => void };
  }
}

export {};
