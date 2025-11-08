export const getBaseurl = () => {
    let base = window.RUNTIME_CONFIG?.API_BASE_URL || 'http://localhost:3000/api';
    if (!base.endsWith("/api")) base += '/api';
    return base;
}

