type PostBody = {
  message?: string;
};

async function fetchGithubZen() {
  try {
    const response = await fetch("https://api.github.com/zen", {
      headers: {
        Accept: "text/plain",
        "User-Agent": "nextjs-learning-demo",
      },
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      throw new Error(`GitHub Zen API responded with ${response.status}`);
    }

    return await response.text();
  } catch {
    return "Keep it logically awesome.";
  }
}

export async function GET() {
  const zen = await fetchGithubZen();

  return Response.json({
    route: "GET /api/learning",
    serverTime: new Date().toISOString(),
    message: "You reached a Route Handler in app/api.",
    externalText: zen,
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as PostBody;
  const message = body.message?.trim() ?? "";

  return Response.json({
    route: "POST /api/learning",
    received: message,
    uppercase: message.toUpperCase(),
    wordCount: message.length === 0 ? 0 : message.split(/\s+/).length,
  });
}
