if (process.env.NODE_ENV === 'development') {
  // Регистрируем проверку до того, как App Router подпишется на popstate.
  window.addEventListener('popstate', (event) => {
    const allowed = window.dispatchEvent(new Event('admin:before-history-change', { cancelable: true }));

    if (!allowed) {
      event.stopImmediatePropagation();
    }
  });
}
