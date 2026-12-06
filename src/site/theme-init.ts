/** Read a local theme preference before rendering. */
((): void => {
    try {
        const theme = localStorage.getItem('langsteps:study-theme');
        if (theme === 'dark' || theme === 'light')
            document.documentElement.dataset.lsTheme = theme;
    }
    catch { /* Storage may be disabled. */ }
})();
