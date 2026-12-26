export function loadClassicScript(document, url) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-a11y-legacy-runtime]');

    if (existing) {
      existing.addEventListener('load', resolve, { once: true });
      existing.addEventListener('error', reject, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = url;
    script.defer = true;
    script.dataset.a11yLegacyRuntime = 'true';
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', reject, { once: true });
    document.head.appendChild(script);
  });
}

export function loadRuntimeStyles(document, urls = []) {
  const candidates = Array.isArray(urls)
    ? urls
    : Object.values(urls ?? {}).flatMap(value => Array.isArray(value) ? value : []);
  const styles = [...new Set(candidates.filter(url => typeof url === 'string' && url))];

  return Promise.all(styles.map(url => new Promise((resolve, reject) => {
    const absoluteUrl = new URL(url, document.baseURI).href;
    const existing = Array.from(document.querySelectorAll('link[data-a11y-runtime-style]'))
      .find(link => link.href === absoluteUrl);

    if (existing?.sheet) {
      resolve(existing);
      return;
    }

    if (existing) {
      existing.addEventListener('load', () => resolve(existing), { once: true });
      existing.addEventListener('error', reject, { once: true });
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    link.dataset.a11yRuntimeStyle = 'true';
    link.addEventListener('load', () => resolve(link), { once: true });
    link.addEventListener('error', reject, { once: true });
    document.head.appendChild(link);
  })));
}
