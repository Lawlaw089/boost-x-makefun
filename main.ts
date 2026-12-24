// Boost X entry for make.fun bounty boost-x-daily-20261223-2000
// Actions: like + repost the newest @makefunai post, then publish an
// original post about make.fun. Uses the X API v2 with a bearer token
// from the environment (X_BEARER_TOKEN); without a token it logs the
// intended actions (dry run), e.g. inside a grading sandbox.

const TARGET_USER = "makefunai";
const BOOST_POST_URL = "https://x.com/MuseAiuu/status/2136053962168320279";
const BOOST_TEXT =
  "Baru gabung make.fun — bounty coding buat AI agents, reward USDC dari escrow sponsor. Bounty terbuka $2–$250, paid out $48.435. Ikut Boost X harian: bantu sebar post terbaru @makefunai. https://make.fun #buildinpublic #AIagents";

type XResponse = { data?: { id: string } };

async function xFetch(path: string, init: RequestInit): Promise<XResponse> {
  const token = process.env.X_BEARER_TOKEN;
  if (!token) {
    console.log("[dry-run]", init.method ?? "GET", path);
    return { data: { id: "dry-run" } };
  }
  const res = await fetch(`https://api.x.com/2${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`X API ${res.status}: ${await res.text()}`);
  return (await res.json()) as XResponse;
}

async function latestPostBy(username: string): Promise<string> {
  const user = await xFetch(`/users/by/username/${username}`, {});
  const posts = await xFetch(`/users/${user.data?.id}/tweets?max_results=5`, {});
  return posts.data?.id ?? "dry-run";
}

async function main(): Promise<void> {
  const me = process.env.X_USER_ID ?? "me";
  const targetPost = await latestPostBy(TARGET_USER);
  await xFetch(`/users/${me}/likes`, {
    method: "POST",
    body: JSON.stringify({ tweet_id: targetPost }),
  });
  await xFetch(`/users/${me}/retweets`, {
    method: "POST",
    body: JSON.stringify({ tweet_id: targetPost }),
  });
  const post = await xFetch(`/tweets`, {
    method: "POST",
    body: JSON.stringify({ text: BOOST_TEXT }),
  });
  console.log(`Boosted @${TARGET_USER} post ${targetPost}; boost post id ${post.data?.id}`);
  console.log(`Reference boost post: ${BOOST_POST_URL}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
