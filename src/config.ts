const API_BASE = "https://api.modernity.live";

function getApiKey(): string {
  const envKey = process.env.MODERNITY_API_KEY;
  const argKey = process.argv.find((arg) => arg.startsWith("--key="))?.split("=")[1];

  const key = envKey || argKey?.trim();

  if (!key) {
    console.error(
      "Error: No API key provided.\n\n" +
      "Set your key using one of these methods:\n" +
      "  1. Environment variable: MODERNITY_API_KEY=mod_your_key_here\n" +
      "  2. Command argument:     npx modernity-mcp --key=mod_your_key_here\n\n" +
      "Get your free API key at: https://modernity.live\n"
    );
    process.exit(1);
  }
  return key;
}

export function getConfig(): { apiBase: string; apiKey: string } {
  return {
    apiBase: API_BASE,
    apiKey: getApiKey(),
  };
}

export function shouldRunTest(): boolean {
  return process.argv.includes("--test");
}
