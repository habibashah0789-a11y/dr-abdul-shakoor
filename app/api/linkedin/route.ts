import { NextResponse } from "next/server";

export interface LinkedInPost {
  id: string;
  text: string;
  publishedAt: string;
  url: string;
}

export async function GET() {
  const token = process.env.LINKEDIN_ACCESS_TOKEN;
  const personUrn = process.env.LINKEDIN_PERSON_URN;

  if (!token || !personUrn) {
    return NextResponse.json(
      {
        configured: false,
        posts: [] as LinkedInPost[],
        message:
          "LinkedIn API credentials (LINKEDIN_ACCESS_TOKEN and LINKEDIN_PERSON_URN) are not configured yet.",
      },
      { status: 200 }
    );
  }

  try {
    const encodedAuthor = encodeURIComponent(personUrn);
    const res = await fetch(
      `https://api.linkedin.com/rest/posts?author=${encodedAuthor}&q=author&count=6`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "X-Restli-Protocol-Version": "2.0.0",
          "LinkedIn-Version": "202405",
        },
        next: { revalidate: 3600 }, // Auto-refresh every hour
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        {
          configured: true,
          posts: [] as LinkedInPost[],
          error: `LinkedIn API returned status ${res.status}. Please check token permissions or expiry.`,
        },
        { status: 502 }
      );
    }

    const data = await res.json();
    const elements = Array.isArray(data?.elements) ? data.elements : [];

    const posts: LinkedInPost[] = elements
      .filter((item: { commentary?: string }) => Boolean(item?.commentary))
      .map(
        (item: {
          id?: string;
          commentary?: string;
          publishedAt?: number;
          createdAt?: number;
        }) => {
          const ts = item.publishedAt || item.createdAt || Date.now();
          const urn = item.id || "";
          return {
            id: urn,
            text: String(item.commentary || ""),
            publishedAt: new Date(ts).toISOString(),
            url: urn
              ? `https://www.linkedin.com/feed/update/${encodeURIComponent(urn)}/`
              : "https://www.linkedin.com/in/dr-abdul-shakoor-pfhea-66309651/",
          };
        }
      );

    return NextResponse.json({ configured: true, posts }, { status: 200 });
  } catch {
    return NextResponse.json(
      {
        configured: true,
        posts: [] as LinkedInPost[],
        error: "Unable to reach LinkedIn API.",
      },
      { status: 502 }
    );
  }
}
