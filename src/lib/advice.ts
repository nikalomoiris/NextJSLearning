export type AdviceResult = {
  advice: string;
  source: string;
  fetchedAt: string;
  error?: string;
};

type AdviceApiResponse = {
  slip: {
    advice: string;
    id: number;
  };
};

const FALLBACK_ADVICE = "Build small things often and ship before it feels perfect.";

export async function getAdviceFromInternet(): Promise<AdviceResult> {
  try {
    const response = await fetch("https://api.adviceslip.com/advice", {
      next: { revalidate: 120 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Advice API responded with ${response.status}`);
    }

    const data = (await response.json()) as AdviceApiResponse;

    return {
      advice: data.slip.advice,
      source: "api.adviceslip.com",
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      advice: FALLBACK_ADVICE,
      source: "local fallback",
      fetchedAt: new Date().toISOString(),
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
