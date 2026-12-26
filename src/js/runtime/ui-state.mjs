export function createRuntimeUiState({ root, panel, launcher, status }) {
  function setStatus(message) {
    if (status) {
      status.textContent = message;
    }
  }

  function setBusy(isBusy) {
    const value = isBusy ? 'true' : 'false';
    root?.setAttribute('aria-busy', value);
    panel?.setAttribute('aria-busy', value);
    launcher?.setAttribute('aria-busy', value);
  }

  return { setStatus, setBusy };
}
