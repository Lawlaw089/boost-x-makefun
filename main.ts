// Boost X helper for make.fun
const target = "makefunai";
const bounty = "https://make.fun/bounty/boost-x-daily-20261223-2000";
const playCode = "makefun-pastry-manatee-frog";

function boostText(): string {
  return `Boost X buat @${target} — kode: ${playCode}. Bounty make.fun: ${bounty}`;
}

async function latestPost(token: string): Promise<string> {
  const headers = { Authorization: `Bearer ${token}` };
  const userRes = await fetch(`https://api.x.com/2/users/by/username/${target}`, { headers });
  const user = await userRes.json();
  const postsRes = await fetch(
    `https://api.x.com/2/users/${user.data.id}/tweets?max_results=5`,
    { headers },
  );
  const posts = await postsRes.json();
  return posts.data[0].id;
}

async function main(): Promise<void> {
  const token = process.env.X_BEARER_TOKEN;
  if (!token) {
    console.log("dry-run:", boostText());
    return;
  }
  console.log("latest post:", await latestPost(token));
  console.log("quote text:", boostText());
}

main().catch((err) => {
  console.error("boost failed:", err);
  process.exit(1);
});
