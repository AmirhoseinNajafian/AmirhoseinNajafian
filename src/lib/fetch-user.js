/** Live public counts; falls back to the values in config.js. */
export async function loadGitHubUser(username, fallback) {
  try {
    const headers = { Accept: "application/vnd.github+json" };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers,
      signal: AbortSignal.timeout(12000),
    });
    if (res.ok) {
      const u = await res.json();
      return { publicRepos: u.public_repos, followers: u.followers, following: u.following };
    }
  } catch {
    // offline: use fallback
  }
  return fallback;
}
