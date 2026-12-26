export const MANAGED_SCOPE_ATTRIBUTE = 'data-a11y-managed';

export function createScopeRules({ window, contentScope } = {}) {
  const rules = new Set();
  const managed = new Set();
  const pending = new Set();
  const exemptions = new Map();
  let observer = null;
  let scheduled = false;

  function eligible(element) {
    return Boolean(element && contentScope?.contains?.(element));
  }
  function applyRule(rule, element) {
    if (!eligible(element) || !element.matches?.(rule.selector) || rule.applied.has(element)) return;
    element.setAttribute?.(MANAGED_SCOPE_ATTRIBUTE, '');
    managed.add(element);
    const restore = rule.apply(element);
    rule.applied.add(element);
    if (typeof restore === 'function') rule.restores.set(element, restore);
  }
  function scan(root) {
    rules.forEach(rule => {
      applyRule(rule, root);
      Array.from(root?.querySelectorAll?.(rule.selector) ?? []).forEach(element => applyRule(rule, element));
    });
  }
  function flush() {
    scheduled = false;
    [...pending].forEach(scan);
    pending.clear();
  }
  function schedule(root) {
    if (root) pending.add(root);
    if (scheduled) return;
    scheduled = true;
    (window?.queueMicrotask ?? globalThis.queueMicrotask)(flush);
  }
  function register(selector, apply) {
    if (typeof selector !== 'string' || !selector || typeof apply !== 'function') throw new TypeError('A scope rule requires a selector and applicator.');
    const rule = { selector, apply, restores: new Map(), applied: new Set() };
    rules.add(rule);
    const root = contentScope?.root?.();
    if (root) scan(root);
    return () => {
      rule.restores.forEach(restore => restore());
      rule.restores.clear();
      rule.applied.clear();
      rules.delete(rule);
    };
  }
  function exempt(element) {
    if (!element?.setAttribute || exemptions.has(element)) return () => {};
    const snapshot = {
      exempt: element.hasAttribute?.('data-a11y-exempt') ?? false,
      exemptValue: element.getAttribute?.('data-a11y-exempt'),
      managed: element.hasAttribute?.('data-a11y-exempt-managed') ?? false,
      managedValue: element.getAttribute?.('data-a11y-exempt-managed'),
    };
    if (!snapshot.exempt) element.setAttribute('data-a11y-exempt', '');
    if (!snapshot.exempt) element.setAttribute('data-a11y-exempt-managed', '');
    exemptions.set(element, snapshot);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      if (!snapshot.exempt) element.removeAttribute?.('data-a11y-exempt');
      else element.setAttribute?.('data-a11y-exempt', snapshot.exemptValue ?? '');
      if (!snapshot.managed) element.removeAttribute?.('data-a11y-exempt-managed');
      else element.setAttribute?.('data-a11y-exempt-managed', snapshot.managedValue ?? '');
      exemptions.delete(element);
    };
  }
  function start() {
    const root = contentScope?.root?.();
    if (!root) return false;
    root.setAttribute?.(MANAGED_SCOPE_ATTRIBUTE, '');
    managed.add(root);
    scan(root);
    const Observer = window?.MutationObserver;
    if (Observer && !observer) {
      observer = new Observer(records => records.forEach(record => Array.from(record.addedNodes ?? []).forEach(schedule)));
      observer.observe(root, { childList: true, subtree: true });
    }
    return true;
  }
  function cleanup() {
    observer?.disconnect?.(); observer = null;
    rules.forEach(rule => rule.restores.forEach(restore => restore()));
    [...exemptions.keys()].forEach(element => {
      const snapshot = exemptions.get(element);
      if (!snapshot.exempt) element.removeAttribute?.('data-a11y-exempt');
      else element.setAttribute?.('data-a11y-exempt', snapshot.exemptValue ?? '');
      if (!snapshot.managed) element.removeAttribute?.('data-a11y-exempt-managed');
      else element.setAttribute?.('data-a11y-exempt-managed', snapshot.managedValue ?? '');
    });
    exemptions.clear();
    rules.clear(); pending.clear(); scheduled = false;
    managed.forEach(element => element.removeAttribute?.(MANAGED_SCOPE_ATTRIBUTE));
    managed.clear();
  }
  return Object.freeze({ register, exempt, start, flush, cleanup, isEligible: eligible });
}
