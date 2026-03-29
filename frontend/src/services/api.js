const api = {
  async fetch(url, options = {}) {
    options.credentials = "include";

    let response = await fetch(url, options);

    if (response.status === 401) {
      // Try refresh
      const refreshResponse = await fetch(
        "http://localhost:8000/auth/refresh_token",
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (refreshResponse.ok) {
        // Retry original request
        response = await fetch(url, options);
      } else {
        // If refresh fails, redirect and return the failed refresh response
        window.location.href = "/login";
        return refreshResponse;
      }
    }

    return response;
  },
};

export default api;
