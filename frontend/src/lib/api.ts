const API_BASE_URL = "http://localhost:8000";

export const fetchWithAuth = async (url: string, options: RequestInit & { responseType?: 'json' | 'blob' | 'text' } = {}) => {
  const { responseType = 'json', ...fetchOptions } = options;
  const token = localStorage.getItem('token');

  const headers = new Headers(fetchOptions.headers);
  if (token) {
    headers.append('Authorization', `Bearer ${token}`);
  }

  if (!headers.has('Content-Type') && !(fetchOptions.body instanceof FormData)) {
    headers.append('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      console.error("Authentication error: Unauthorized.");
    }
    const errorData = await response.json().catch(() => ({ detail: "An unknown error occurred" }));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  if (responseType === 'blob') {
    return response.blob();
  }
  if (responseType === 'text') {
    return response.text();
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.indexOf("application/json") !== -1) {
    return response.json();
  } else {
    return;
  }
};

export const fetchPublic = async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers);
    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
        headers.append('Content-Type', 'application/json');
    }

    const response = await fetch(`${API_BASE_URL}${url}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "An unknown error occurred" }));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") !== -1) {
        return response.json();
    } else {
        return;
    }
};
