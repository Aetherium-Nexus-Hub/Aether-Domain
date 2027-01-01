interface Env {
  ASSETS: Fetcher;
  SQUARESPACE_API_KEY?: string;
}

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

async function squarespaceGet(
  apiKey: string,
  path: string,
): Promise<Response> {
  return fetch(`https://api.squarespace.com${path}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "User-Agent": "Aetherium-Nexus-Node/1.0",
    },
  });
}

async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);

  if (request.method === "GET" && url.pathname === "/api/health") {
    return json({ status: "ok", domain: "Aether-Domain Anchored" });
  }

  if (request.method === "POST" && url.pathname === "/api/squarespace/sync") {
    const apiKey = env.SQUARESPACE_API_KEY;
    if (!apiKey) {
      return json(
        {
          success: false,
          message:
            "System Error: SQUARESPACE_API_KEY not found in core environment. Data Sync Failed.",
        },
        500,
      );
    }

    try {
      const response = await squarespaceGet(
        apiKey,
        "/1.0/commerce/inventory",
      );
      if (!response.ok) {
        const errorData = await response.text();
        return json(
          {
            success: false,
            message: `Squarespace API Warning: [${response.status} ${response.statusText}] ${errorData}`,
          },
          response.status,
        );
      }

      const data = (await response.json()) as { inventory?: unknown[] };
      return json({
        success: true,
        message: "Squarespace API Synchronized successfully. Data stream active.",
        itemCount: data.inventory?.length || 0,
        data,
      });
    } catch (error) {
      console.error(
        JSON.stringify({
          message: "Squarespace Integration Error",
          error: error instanceof Error ? error.message : "Unknown routing error",
        }),
      );
      return json(
        {
          success: false,
          message: `Network Fault in Aether-Domain linkage: ${error instanceof Error ? error.message : "Unknown routing error"}`,
        },
        500,
      );
    }
  }

  if (request.method === "GET" && url.pathname === "/api/squarespace/products") {
    const apiKey = env.SQUARESPACE_API_KEY;
    if (!apiKey) {
      return json(
        {
          success: false,
          message: "System Error: SQUARESPACE_API_KEY not found.",
        },
        500,
      );
    }

    try {
      const response = await squarespaceGet(apiKey, "/1.0/commerce/products");
      if (!response.ok) {
        const errorData = await response.text();
        return json(
          {
            success: false,
            message: `Squarespace API Warning: [${response.status} ${response.statusText}] ${errorData}`,
          },
          response.status,
        );
      }

      const data = (await response.json()) as { products?: unknown[] };
      return json({
        success: true,
        products: data.products || [],
      });
    } catch (error) {
      console.error(
        JSON.stringify({
          message: "Squarespace Products Error",
          error: error instanceof Error ? error.message : "Unknown routing error",
        }),
      );
      return json(
        {
          success: false,
          message: `Network Fault: ${error instanceof Error ? error.message : "Unknown routing error"}`,
        },
        500,
      );
    }
  }

  return json({ success: false, message: "Not found" }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
