import { NextResponse } from "next/server";
import { ENGINEERING_ACTIVITY } from "@/data/portfolio";

export const revalidate = 3600;

export interface GitHubActivityItem {
  action: string;
  target: string;
  time: string;
  href: string;
}

export interface GitHubPayload {
  source: "github-graphql" | "github-rest" | "cv-fallback";
  username: string;
  followers: number | null;
  publicRepos: number | null;
  totalStars: number | null;
  totalContributions: number | null;
  currentStreak: number | null;
  activeDays: number | null;
  monthlyRings: number[][] | null; // 5 rings x 24 spokes (intensity 0..4)
  recentActivity: GitHubActivityItem[];
}

const GITHUB_USERNAME = process.env.GITHUB_USERNAME || "Jayflux";

function buildFallbackPayload(): GitHubPayload {
  return {
    source: "cv-fallback",
    username: GITHUB_USERNAME,
    followers: null,
    publicRepos: null,
    totalStars: null,
    totalContributions: null,
    currentStreak: null,
    activeDays: null,
    monthlyRings: null,
    recentActivity: ENGINEERING_ACTIVITY,
  };
}

function buildMonthlyRingsFromDays(
  days: Array<{ date: string; contributionCount: number }>
): number[][] {
  // Group 365 days into 24 half-month buckets across 5 concentric rings
  const rings: number[][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 24 }, () => 0)
  );
  if (!days.length) return rings;

  const bucketSize = Math.max(1, Math.floor(days.length / 24));
  for (let spoke = 0; spoke < 24; spoke++) {
    const start = spoke * bucketSize;
    const slice = days.slice(start, start + bucketSize);
    for (let ring = 0; ring < 5; ring++) {
      const sample = slice[ring % slice.length];
      const count = sample ? sample.contributionCount : 0;
      const level =
        count >= 8 ? 4 : count >= 5 ? 3 : count >= 2 ? 2 : count >= 1 ? 1 : 0;
      rings[ring][spoke] = level;
    }
  }
  return rings;
}

function formatRelativeDate(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diffMs / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "1d ago";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

async function fetchGraphQL(token: string): Promise<GitHubPayload | null> {
  const query = `
    query($login: String!) {
      user(login: $login) {
        followers { totalCount }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: {field: PUSHED_AT, direction: DESC}) {
          totalCount
          nodes {
            name
            url
            stargazerCount
            pushedAt
          }
        }
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "najwan-portfolio",
    },
    body: JSON.stringify({ query, variables: { login: GITHUB_USERNAME } }),
    next: { revalidate: 3600 },
  });

  if (!res.ok) return null;
  const json = await res.json();
  const user = json?.data?.user;
  if (!user) return null;

  const weeks: Array<{
    contributionDays: Array<{ date: string; contributionCount: number }>;
  }> = user.contributionsCollection?.contributionCalendar?.weeks || [];

  const allDays = weeks.flatMap((w) => w.contributionDays || []);
  const activeDays = allDays.filter((d) => d.contributionCount > 0).length;

  let currentStreak = 0;
  for (let i = allDays.length - 1; i >= 0; i--) {
    if (allDays[i].contributionCount > 0) {
      currentStreak++;
    } else if (i < allDays.length - 1) {
      break;
    }
  }

  const repos: Array<{
    name: string;
    url: string;
    stargazerCount: number;
    pushedAt: string;
  }> = user.repositories?.nodes || [];

  const totalStars = repos.reduce((sum, r) => sum + (r.stargazerCount || 0), 0);

  const recentActivity: GitHubActivityItem[] = repos.slice(0, 5).map((r) => ({
    action: "Pushed",
    target: `${GITHUB_USERNAME}/${r.name}`,
    time: formatRelativeDate(r.pushedAt),
    href: r.url,
  }));

  return {
    source: "github-graphql",
    username: GITHUB_USERNAME,
    followers: user.followers?.totalCount ?? 0,
    publicRepos: user.repositories?.totalCount ?? repos.length,
    totalStars,
    totalContributions:
      user.contributionsCollection?.contributionCalendar?.totalContributions ?? 0,
    currentStreak,
    activeDays,
    monthlyRings: buildMonthlyRingsFromDays(allDays),
    recentActivity: recentActivity.length ? recentActivity : ENGINEERING_ACTIVITY,
  };
}

async function fetchPublicRest(): Promise<GitHubPayload | null> {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "najwan-portfolio",
  };

  const [userRes, reposRes, eventsRes] = await Promise.all([
    fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
      headers,
      next: { revalidate: 3600 },
    }),
    fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=pushed`,
      { headers, next: { revalidate: 3600 } }
    ),
    fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=10`,
      { headers, next: { revalidate: 3600 } }
    ),
  ]);

  if (!userRes.ok) return null;
  const user = await userRes.json();
  const repos = reposRes.ok ? await reposRes.json() : [];
  const events = eventsRes.ok ? await eventsRes.json() : [];

  const totalStars = Array.isArray(repos)
    ? repos.reduce(
        (sum: number, r: { stargazers_count?: number }) =>
          sum + (r.stargazers_count || 0),
        0
      )
    : null;

  const recentFromEvents: GitHubActivityItem[] = Array.isArray(events)
    ? events.slice(0, 5).map(
        (ev: {
          type?: string;
          repo?: { name?: string };
          created_at?: string;
        }) => ({
          action: ev.type === "WatchEvent" ? "Starred" : "Activity",
          target: ev.repo?.name || `${GITHUB_USERNAME}/repo`,
          time: ev.created_at ? formatRelativeDate(ev.created_at) : "recent",
          href: `https://github.com/${ev.repo?.name || GITHUB_USERNAME}`,
        })
      )
    : [];

  return {
    source: "github-rest",
    username: GITHUB_USERNAME,
    followers: typeof user.followers === "number" ? user.followers : null,
    publicRepos: typeof user.public_repos === "number" ? user.public_repos : null,
    totalStars,
    totalContributions: null,
    currentStreak: null,
    activeDays: null,
    monthlyRings: null,
    recentActivity: recentFromEvents.length
      ? recentFromEvents
      : ENGINEERING_ACTIVITY,
  };
}

export async function GET() {
  try {
    const token = process.env.GITHUB_TOKEN?.trim();
    if (token) {
      const gql = await fetchGraphQL(token);
      if (gql) return NextResponse.json(gql);
    }

    const rest = await fetchPublicRest();
    if (rest) return NextResponse.json(rest);

    return NextResponse.json(buildFallbackPayload());
  } catch {
    return NextResponse.json(buildFallbackPayload());
  }
}
