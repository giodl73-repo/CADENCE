export async function loadEphemeris() {
  if (globalThis.Astronomy) return;
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = new URL("vendor/astronomy-engine-2.1.19.js", import.meta.url);
    script.onload = resolve;
    script.onerror = () => reject(new Error("Astronomical ephemeris could not load."));
    document.head.append(script);
  });
}
