import { PROFILE_PRESET_KEY } from './user-state.mjs';

function setting(feature, key, fallback = '') {
  return feature?.settings && Object.hasOwn(feature.settings, key) ? feature.settings[key] : fallback;
}

function text(i18n, key, fallback = '') {
  return String(i18n?.t?.(key, fallback) ?? fallback);
}

function append(document, parent, tag, className = '', value = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  parent.appendChild(node);
  return node;
}

function cardHeader(document, feature, className, fallbackLabel = '') {
  const article = document.createElement('article');
  article.className = `a11y-card ${className}`;
  article.setAttribute('data-role', 'feature-card');
  const meta = append(document, article, 'div', 'meta');
  meta.setAttribute('data-role', 'feature-meta');
  append(document, meta, 'span', 'label', feature?.label || fallbackLabel);
  if (feature?.hint) append(document, meta, 'span', 'hint', feature.hint);
  return article;
}

function configuredProfiles(feature) {
  const profiles = setting(feature, 'profiles', setting(feature, 'profile_definitions', []));
  return Array.isArray(profiles) ? profiles.filter((profile) => profile && typeof profile === 'object') : [];
}

function configuredList(feature, key) {
  const value = setting(feature, key, []);
  if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean);
  return typeof value === 'string' ? value.split(',').map((item) => item.trim()).filter(Boolean) : [];
}

export function initializeCoreFeatures({ document, context, systemPreferences = null, profileController = null } = {}) {
  if (!document || !context) throw new TypeError('Core features require document and context.');
  const removers = new Set();
  const unregister = new Set();
  const i18n = context.i18n;
  let cleaned = false;

  function listen(target, type, handler) {
    target?.addEventListener?.(type, handler);
    const remove = () => target?.removeEventListener?.(type, handler);
    removers.add(remove);
    return remove;
  }

  function groupFor(key) {
    return context.searchModel?.get?.(key)?.group
      || context.searchModel?.all?.().find((descriptor) => descriptor.key === key)?.group
      || '';
  }

  async function applyProfile(profile) {
    const keys = Array.isArray(profile?.features) ? profile.features.filter((key) => typeof key === 'string' && key) : [];
    const commands = Array.isArray(profile?.commands) ? profile.commands : [];
    const groups = new Set(keys.map(groupFor).filter(Boolean));
    commands.forEach((command) => { if (command?.group) groups.add(command.group); });
    const services = new Map(await Promise.all([...groups].map(async (group) => [group, await context.ensureGroup(group)])));
    keys.forEach((key) => context.set?.(key, true));
    for (const command of commands) {
      const service = services.get(command?.group);
      const method = typeof command?.method === 'string' ? command.method : '';
      if (service && method && typeof service[method] === 'function') {
        const args = Array.isArray(command.args) ? command.args : [command.value];
        await service[method](...args);
      }
    }
    return { keys, services };
  }

  async function applyConfiguredProfile(profile, profiles) {
    if (typeof profileController?.applyProfile === 'function') return profileController.applyProfile(profile, profiles);
    const keys = Array.isArray(profile?.features)
      ? profile.features.filter(key => typeof key === 'string' && key)
      : [];
    const previous = Object.fromEntries(keys.map(key => [key, Boolean(context.get?.(key) ?? context.state?.[key])]));
    try {
      const result = await applyProfile(profile);
      try { context.storage?.setItem?.(PROFILE_PRESET_KEY, String(profile?.key || '')); } catch { /* blocked storage */ }
      return result;
    } catch (error) {
      keys.forEach(key => context.set?.(key, previous[key]));
      throw error;
    }
  }

  async function deactivateConfiguredProfile(profile) {
    if (typeof profileController?.deactivateProfile === 'function') return profileController.deactivateProfile(profile);
    const keys = Array.isArray(profile?.features)
      ? profile.features.filter(key => typeof key === 'string' && key)
      : [];
    keys.forEach(key => context.set?.(key, false));
    try { context.storage?.removeItem?.(PROFILE_PRESET_KEY); } catch { /* blocked storage */ }
    return { keys };
  }

  function createProfiles(feature) {
    const article = cardHeader(document, feature, 'a11y-card--profiles', text(i18n, 'profiles_title'));
    const intro = setting(feature, 'intro');
    if (intro && intro !== feature?.hint) append(document, article, 'p', 'a11y-profile__intro', intro);
    const list = append(document, article, 'div', 'a11y-profile-list');
    const status = append(document, article, 'div', 'a11y-profile__status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const applyLabel = setting(feature, 'apply_label', text(i18n, 'profiles_apply'));
    const profiles = configuredProfiles(feature);
    const buttons = new Map();
    const profileActions = new Set();
    let clearTarget = null;
    let clearButton = null;
    let profileBusy = false;
    const setProfileBusy = (busy) => {
      profileBusy = Boolean(busy);
      profileActions.forEach((action) => {
        action.disabled = profileBusy;
        action.setAttribute?.('aria-busy', profileBusy ? 'true' : 'false');
      });
    };
    const storedProfile = () => {
      try { return String(context.storage?.getItem?.(PROFILE_PRESET_KEY) || ''); } catch { return ''; }
    };
    const featureKeys = profile => Array.isArray(profile?.features)
      ? profile.features.filter(key => typeof key === 'string' && key)
      : [];
    const featureIsActive = key => typeof context.get === 'function'
      ? Boolean(context.get(key))
      : Boolean(context.state?.[key]);
    const syncProfileButtons = () => {
      const selected = storedProfile();
      let selectedTarget = null;
      let fallbackTarget = null;
      buttons.forEach(({ button, badge }, profile) => {
        const keys = featureKeys(profile);
        const activeCount = keys.filter(featureIsActive).length;
        const state = keys.length && activeCount === keys.length ? 'active' : activeCount > 0 ? 'partial' : 'inactive';
        const active = state === 'active';
        const partial = state === 'partial';
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
        button.classList?.toggle?.('is-active', active);
        button.classList?.toggle?.('is-partial', partial);
        button.dataset.profileState = state;
        badge.hidden = state === 'inactive';
        badge.textContent = active
          ? setting(feature, 'active_badge_label', text(i18n, 'profiles_active'))
          : setting(feature, 'partial_badge_label', text(i18n, 'profiles_partial'));
        const stateLabel = active
          ? setting(feature, 'active_profile_label', text(i18n, 'profiles_active_profile'))
          : partial ? setting(feature, 'partial_profile_label', text(i18n, 'profiles_partial_profile')) : applyLabel;
        button.setAttribute('aria-label', [stateLabel, profile.label].filter(Boolean).join(': '));
        if (state !== 'inactive') {
          if (selected && selected === String(profile.key || '')) selectedTarget = profile;
          if (!fallbackTarget || active) fallbackTarget = profile;
        }
      });
      clearTarget = selectedTarget || fallbackTarget;
      if (clearButton) {
        clearButton.hidden = !clearTarget;
        clearButton.dataset.profileKey = clearTarget ? String(clearTarget.key || '') : '';
      }
    };
    profiles.forEach((profile) => {
      const button = append(document, list, 'button', 'a11y-profile-option');
      button.type = 'button';
      button.dataset.profileKey = String(profile.key || '');
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', [applyLabel, profile.label].filter(Boolean).join(': '));
      profileActions.add(button);
      append(document, button, 'span', 'a11y-profile-option__title', profile.label || '');
      if (profile.hint) append(document, button, 'span', 'a11y-profile-option__hint', profile.hint);
      const badge = append(document, button, 'span', 'a11y-profile-option__state');
      badge.hidden = true;
      buttons.set(profile, { button, badge });
      featureKeys(profile).forEach(key => {
        const remove = context.registerFeature?.(key, syncProfileButtons);
        if (typeof remove === 'function') unregister.add(remove);
      });
      listen(button, 'click', async () => {
        if (profileBusy) return;
        setProfileBusy(true);
        try {
          await applyConfiguredProfile(profile, profiles);
          syncProfileButtons();
          status.textContent = setting(feature, 'applied_status', text(i18n, 'profiles_applied'));
        } catch {
          status.textContent = setting(feature, 'error_status', text(i18n, 'profiles_error'));
        } finally {
          setProfileBusy(false);
        }
      });
    });
    const actions = append(document, article, 'div', 'a11y-profile__actions');
    clearButton = append(document, actions, 'button', 'a11y-profile__clear', setting(feature, 'clear_label', text(i18n, 'profiles_clear')));
    clearButton.type = 'button';
    clearButton.hidden = true;
    profileActions.add(clearButton);
    listen(clearButton, 'click', async () => {
      if (!clearTarget || profileBusy) return;
      setProfileBusy(true);
      try {
        await deactivateConfiguredProfile(clearTarget);
        status.textContent = setting(feature, 'cleared_status', text(i18n, 'profiles_cleared'));
      } catch {
        status.textContent = setting(feature, 'error_status', text(i18n, 'profiles_error'));
      } finally {
        setProfileBusy(false);
        syncProfileButtons();
      }
    });
    syncProfileButtons();
    const systemPreviewLabel = setting(feature, 'system_preview_label', setting(feature, 'system_suggestions_label'));
    if (systemPreferences && systemPreviewLabel) {
      const system = append(document, article, 'section', 'a11y-profile-system');
      const previewButton = append(document, system, 'button', 'a11y-profile-system__preview', systemPreviewLabel);
      previewButton.type = 'button';
      const output = append(document, system, 'div', 'a11y-profile-system__output');
      output.hidden = true;
      const systemStatus = append(document, system, 'div', 'a11y-profile-system__status');
      systemStatus.setAttribute('role', 'status');
      systemStatus.setAttribute('aria-live', 'polite');
      const labelFor = item => setting(feature, `system_${String(item?.type || '').replace(/-/g, '_')}_${String(item?.value || '').replace(/-/g, '_')}_label`,
        setting(feature, `system_${String(item?.type || '').replace(/-/g, '_')}_label`));
      const renderItems = (parent, title, items) => {
        const labelled = items.map(item => labelFor(item)).filter(Boolean);
        if (!labelled.length) return;
        if (title) append(document, parent, 'h4', 'a11y-profile-system__heading', title);
        const itemList = append(document, parent, 'ul', 'a11y-profile-system__list');
        labelled.forEach(label => append(document, itemList, 'li', 'a11y-profile-system__item', label));
      };
      listen(previewButton, 'click', () => {
        const plan = systemPreferences.preview();
        output.replaceChildren?.();
        if (!output.replaceChildren) while (output.firstChild) output.firstChild.remove?.();
        renderItems(output, setting(feature, 'system_observations_title'), plan?.information ?? []);
        renderItems(output, setting(feature, 'system_actions_title'), plan?.actions ?? []);
        if (Array.isArray(plan?.actions) && plan.actions.length) {
          const applyButton = append(document, output, 'button', 'a11y-profile-system__apply', setting(feature, 'system_apply_label'));
          applyButton.type = 'button';
          listen(applyButton, 'click', async () => {
            applyButton.disabled = true;
            try {
              await systemPreferences.apply(plan);
              systemStatus.textContent = setting(feature, 'system_applied_status');
            } catch {
              systemStatus.textContent = setting(feature, 'system_error_status');
            } finally {
              applyButton.disabled = false;
            }
          });
        }
        output.hidden = false;
      });
    }
    return article;
  }

  function createFeedback(feature) {
    const article = cardHeader(document, feature, 'a11y-card--feedback', text(i18n, 'feedback_title'));
    const intro = setting(feature, 'intro');
    if (intro && intro !== feature?.hint) append(document, article, 'p', 'a11y-feedback__intro', intro);
    const form = append(document, article, 'form', 'a11y-feedback__form');
    const fieldset = append(document, form, 'fieldset', 'a11y-feedback__fieldset');
    append(document, fieldset, 'legend', 'a11y-feedback__legend', setting(feature, 'rating_label', text(i18n, 'feedback_rating')));
    const choices = append(document, fieldset, 'div', 'a11y-feedback__choices');
    const ratingName = `a11y-feedback-${Math.random().toString(36).slice(2)}`;
    const ratingInputs = [];
    [['yes','rating_yes'],['partial','rating_partial'],['no','rating_no']].forEach(([value,key]) => {
      const label = append(document, choices, 'label', 'a11y-feedback-choice');
      const input = append(document, label, 'input');
      input.type = 'radio'; input.name = ratingName; input.value = value;
      append(document, label, 'span', '', setting(feature, key, text(i18n, `feedback_${value}`)));
      ratingInputs.push(input);
    });
    const commentLabel = append(document, form, 'label', 'a11y-feedback__comment', setting(feature, 'comment_label', text(i18n, 'feedback_comment')));
    const comment = append(document, commentLabel, 'textarea');
    comment.rows = 4; comment.maxLength = 1000; comment.name = 'comment';
    const consentLabel = append(document, form, 'label', 'a11y-feedback__consent');
    const consent = append(document, consentLabel, 'input');
    consent.type = 'checkbox'; consent.name = 'consent'; consent.value = '1';
    append(document, consentLabel, 'span', '', setting(feature, 'consent_label', text(i18n, 'feedback_consent')));
    const honeypot = append(document, form, 'input', 'a11y-feedback__honeypot');
    honeypot.type = 'text'; honeypot.name = 'website'; honeypot.tabIndex = -1; honeypot.autocomplete = 'off'; honeypot.setAttribute('aria-hidden', 'true');
    const submit = append(document, form, 'button', 'a11y-btn primary', setting(feature, 'save_label', text(i18n, 'feedback_submit')));
    submit.type = 'submit';
    const status = append(document, article, 'div', 'a11y-feedback__status');
    status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    listen(form, 'submit', async (event) => {
      event.preventDefault();
      const rating = ratingInputs.find((input) => input.checked)?.value || '';
      if (!rating) { status.textContent = setting(feature, 'empty_status', text(i18n, 'feedback_empty')); return; }
      if (!consent.checked) { status.textContent = setting(feature, 'consent_status', text(i18n, 'feedback_consent_required')); return; }
      const endpoint = setting(feature, 'submit_endpoint');
      const nonce = setting(feature, 'submit_nonce');
      const fetcher = context.fetch || document.defaultView?.fetch;
      const FormDataConstructor = document.defaultView?.FormData || globalThis.FormData;
      if (!endpoint || !nonce || typeof fetcher !== 'function' || typeof FormDataConstructor !== 'function') {
        status.textContent = setting(feature, 'submit_error_status', text(i18n, 'feedback_error'));
        return;
      }
      const payload = new FormDataConstructor();
      payload.set('action', setting(feature, 'submit_action', ''));
      payload.set('nonce', nonce);
      payload.set('rating', rating);
      payload.set('comment', String(comment.value || '').trim());
      payload.set('consent', '1');
      payload.set('website', honeypot.value || '');
      payload.set('page_url', setting(feature, 'page_url', document.location?.href || ''));
      payload.set('active_features', JSON.stringify(Object.keys(context.state ?? {}).filter((key) => context.state[key])));
      submit.disabled = true;
      status.textContent = setting(feature, 'sending_status', text(i18n, 'feedback_sending'));
      try {
        const response = await fetcher(endpoint, { method: 'POST', credentials: 'same-origin', body: payload });
        let body = null;
        try { body = await response.json(); } catch { body = null; }
        const message = typeof body?.data?.message === 'string' ? body.data.message : '';
        if (!response.ok || body?.success !== true) throw new Error(message);
        ratingInputs.forEach((input) => { input.checked = false; });
        comment.value = ''; consent.checked = false; honeypot.value = '';
        status.textContent = message || setting(feature, 'saved_status', text(i18n, 'feedback_saved'));
      } catch (error) {
        status.textContent = error?.message || setting(feature, 'submit_error_status', text(i18n, 'feedback_error'));
      } finally {
        submit.disabled = false;
      }
    });
    return article;
  }

  function createStatement(feature) {
    const article = cardHeader(document, feature, 'a11y-card--statement', text(i18n, 'statement_title'));
    const intro = setting(feature, 'intro');
    if (intro && intro !== feature?.hint) append(document, article, 'p', 'a11y-statement__intro', intro);
    const statusText = setting(feature, 'audit_status_text');
    const auditDate = setting(feature, 'audit_date');
    if (statusText || auditDate) append(document, article, 'p', 'a11y-statement__status', [statusText, auditDate].filter(Boolean).join(' · '));
    const url = setting(feature, 'declaration_url');
    if (url) {
      const link = append(document, article, 'a', 'a11y-btn primary', setting(feature, 'declaration_label', text(i18n, 'statement_open')));
      link.href = url; link.target = '_blank'; link.rel = 'noopener';
    }
    const note = setting(feature, 'source_note');
    if (note) append(document, article, 'p', 'a11y-statement__note', note);
    return article;
  }

  function createCredits(feature) {
    const article = cardHeader(document, feature, 'a11y-card--project-credits', text(i18n, 'credits_title'));
    const intro = setting(feature, 'intro');
    if (intro && intro !== feature?.hint) append(document, article, 'p', 'a11y-project-credits__intro', intro);
    const people = configuredList(feature, 'credits_people').length ? configuredList(feature, 'credits_people') : configuredList(feature, 'credits_names');
    if (people.length) {
      const list = append(document, article, 'ul', 'a11y-project-credits__list');
      const label = setting(feature, 'credits_label', text(i18n, 'credits_list'));
      if (label) list.setAttribute('aria-label', label);
      people.forEach((person) => append(document, list, 'li', 'a11y-project-credits__item', person));
    }
    return article;
  }

  [['profile-presets',createProfiles],['user-feedback',createFeedback],['accessibility-statement',createStatement],['project-credits',createCredits]].forEach(([template,factory]) => {
    const remove = context.registerFeatureFactory(template, factory);
    if (typeof remove === 'function') unregister.add(remove);
  });

  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    removers.forEach((remove) => remove());
    removers.clear();
    unregister.forEach((remove) => remove());
    unregister.clear();
  }
  return Object.freeze({ cleanup, applyProfile });
}

export default initializeCoreFeatures;

export { PROFILE_PRESET_KEY };
