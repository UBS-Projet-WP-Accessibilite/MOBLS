let disclosureId = 0;

export function attachCardDisclosure({ document, card, controls, labels = {} } = {}) {
  if (!document || !card || !controls) return { sync() {} };

  const button = document.createElement('button');
  const controlId = `a11y-card-options-${++disclosureId}`;
  const showLabel = labels.show || '';
  const hideLabel = labels.hide || showLabel;
  let expanded = false;

  button.type = 'button';
  button.className = 'a11y-card__advanced-toggle';
  button.setAttribute('data-role', 'advanced-options-toggle');
  button.setAttribute('aria-controls', controlId);
  controls.id = controlId;
  card.appendChild(button);

  function render(enabled) {
    const visible = Boolean(enabled) || expanded;
    button.hidden = Boolean(enabled);
    button.setAttribute('aria-hidden', enabled ? 'true' : 'false');
    controls.hidden = !visible;
    controls.setAttribute?.('aria-hidden', visible ? 'false' : 'true');
    button.setAttribute('aria-expanded', visible ? 'true' : 'false');
    button.textContent = expanded ? hideLabel : showLabel;
    card.classList?.toggle?.('is-compact', !visible);
  }

  button.addEventListener?.('click', () => {
    expanded = !expanded;
    render(false);
  });

  render(false);
  return Object.freeze({ sync: render, button, controls });
}

export default attachCardDisclosure;
