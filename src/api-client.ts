import axios, { AxiosError } from "axios";

export interface ApiClient {
  client: ReturnType<typeof axios.create>;
  apiKey: string;
}

export function createApiClient(apiBase: string, apiKey: string): ApiClient {
  const client = axios.create({
    baseURL: apiBase,
    timeout: 30_000,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  });

  client.interceptors.response.use(
    (res) => res,
    (err: AxiosError) => {
      // No response at all — network / DNS / timeout
      if (!err.response) {
        if (err.code === "ECONNABORTED" || err.message?.includes("timeout")) {
          throw new Error(
            "Request timed out. The Modernity API may be slow or unreachable. Try again in a moment."
          );
        }
        if (err.code === "ENOTFOUND" || err.code === "ECONNREFUSED" || err.code === "ERR_NETWORK") {
          throw new Error(
            "Cannot reach the Modernity API (api.modernity.live). Check your internet connection and try again."
          );
        }
        throw new Error(`Network error: ${err.message || "Unable to connect to the Modernity API."}`);
      }

      if (err.response.status === 401) {
        throw new Error(
          "Your API key is invalid. Check your MODERNITY_API_KEY in Cursor settings or .cursor/mcp.json. " +
          "You can view or regenerate your key at https://modernity.live/dashboard.html"
        );
      }
      if (err.response.status === 403) {
        throw new Error(
          "Access denied. This feature may require a higher plan. " +
          "Check your current tier at https://modernity.live/dashboard.html"
        );
      }
      if (err.response.status === 429) {
        const retryAfter = (err.response.data as { retry_after_seconds?: number })?.retry_after_seconds;
        const msg = retryAfter
          ? `Rate limit exceeded. Retry in ${Math.ceil(retryAfter)} seconds.`
          : "Rate limit exceeded. Please wait before retrying.";
        throw new Error(msg);
      }
      if (err.response.status >= 500) {
        throw new Error(
          "The Modernity API returned a server error. This is usually temporary — try again in a moment."
        );
      }
      const detail = (err.response.data as { detail?: string })?.detail;
      throw new Error(detail || err.message || "API request failed.");
    }
  );

  return { client, apiKey };
}
