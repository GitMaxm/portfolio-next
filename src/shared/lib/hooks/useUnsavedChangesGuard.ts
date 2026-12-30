import { useEffect } from 'react';

export const UNSAVED_CHANGES_MESSAGE = 'Есть несохранённые изменения. Уйти без сохранения?';

interface IWindowWithNavigation extends Window {
  navigation?: { currentEntry: NavigationHistoryEntry | null };
}

const isInternalNavigation = (event: MouseEvent, link: HTMLAnchorElement): boolean => {
  if (event.defaultPrevented || event.button !== 0) {
    return false;
  }

  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return false;
  }

  if (link.target && link.target !== '_self') {
    return false;
  }

  if (link.hasAttribute('download')) {
    return false;
  }

  const url = new URL(link.href, window.location.href);

  return url.origin === window.location.origin && url.href !== window.location.href;
};

export const useUnsavedChangesGuard = (isDirty: boolean) => {
  useEffect(() => {
    if (!isDirty) {
      return;
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    const { navigation } = window as IWindowWithNavigation;
    const formIndex = navigation?.currentEntry?.index;
    const formUrl = window.location.href;
    const formState = window.history.state;
    let restoring = false;

    const handleHistoryChange = (event: Event) => {
      if (restoring) {
        restoring = false;
        event.preventDefault();

        return;
      }

      if (window.location.href === formUrl || window.confirm(UNSAVED_CHANGES_MESSAGE)) {
        return;
      }

      // URL уже сменился. Возвращаем запись формы до обработки перехода роутером.
      event.preventDefault();
      const currentIndex = navigation?.currentEntry?.index;

      if (formIndex !== undefined && currentIndex !== undefined && formIndex !== currentIndex) {
        restoring = true;
        window.history.go(formIndex - currentIndex);
      } else {
        window.history.pushState(formState, '', formUrl);
      }
    };

    const handleClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest('a[href]');

      if (!(link instanceof HTMLAnchorElement) || !isInternalNavigation(event, link)) {
        return;
      }

      if (!window.confirm(UNSAVED_CHANGES_MESSAGE)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('admin:before-history-change', handleHistoryChange);
    document.addEventListener('click', handleClick, true);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('admin:before-history-change', handleHistoryChange);
      document.removeEventListener('click', handleClick, true);
    };
  }, [isDirty]);
};
