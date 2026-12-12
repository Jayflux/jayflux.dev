import React from "react";

export function GithubIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function LinkedinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function TechIcon({
  name,
  className = "w-4 h-4 shrink-0",
}: {
  name: string;
  className?: string;
}) {
  const key = name.toLowerCase();

  // Next.js / Next.js 16
  if (key.includes("next")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M9 15V9l7 9" />
        <path d="M15 9v3.5" />
      </svg>
    );
  }

  // React / React 19
  if (key.includes("react")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className={className}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="1.75" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="9" ry="3.6" />
        <ellipse
          cx="12"
          cy="12"
          rx="9"
          ry="3.6"
          transform="rotate(60 12 12)"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="9"
          ry="3.6"
          transform="rotate(120 12 12)"
        />
      </svg>
    );
  }

  // TypeScript
  if (key.includes("typescript")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
        <path d="M7.5 11.5h4.5M9.75 11.5v5.5" />
        <path d="M16.5 12.2c-.35-.45-.9-.7-1.6-.7-1.05 0-1.7.55-1.7 1.35 0 .8.65 1.15 1.75 1.4 1.05.25 1.65.6 1.65 1.4 0 .85-.75 1.35-1.85 1.35-.8 0-1.5-.28-1.9-.8" />
      </svg>
    );
  }

  // Vanilla JS / JavaScript
  if (key.includes("js") || key.includes("javascript")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
        <path d="M11 11.5v4c0 .9-.5 1.5-1.4 1.5-.6 0-1-.25-1.3-.65" />
        <path d="M16.5 12.2c-.35-.45-.9-.7-1.55-.7-.95 0-1.55.5-1.55 1.25 0 .75.6 1.1 1.6 1.35 1 .25 1.55.6 1.55 1.35 0 .85-.7 1.35-1.7 1.35-.75 0-1.4-.28-1.75-.8" />
      </svg>
    );
  }

  // Node.js
  if (key.includes("node")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M12 2.75 20 7.35v9.3L12 21.25 4 16.65v-9.3L12 2.75Z" />
        <path d="M9.5 15V9l5 6V9" />
      </svg>
    );
  }

  // PostgreSQL
  if (key.includes("postgres")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <ellipse cx="12" cy="6" rx="7" ry="3" />
        <path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
        <path d="M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" />
      </svg>
    );
  }

  // Prisma
  if (key.includes("prisma")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M12.5 3.2 4.5 16.8l7.5 4 7.5-3.2L12.5 3.2Z" />
        <path d="M12.5 3.2 12 20.8" />
      </svg>
    );
  }

  // Tailwind CSS
  if (key.includes("tailwind")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M6.5 9.5c1-2.5 2.7-3.5 5-3.5 3 0 3.4 2.2 5 2.5 1.3.25 2.4-.25 3.3-1.5-1 2.5-2.7 3.5-5 3.5-3 0-3.4-2.2-5-2.5-1.3-.25-2.4.25-3.3 1.5Z" />
        <path d="M4.2 15.5c1-2.5 2.7-3.5 5-3.5 3 0 3.4 2.2 5 2.5 1.3.25 2.4-.25 3.3-1.5-1 2.5-2.7 3.5-5 3.5-3 0-3.4-2.2-5-2.5-1.3-.25-2.4.25-3.3 1.5Z" />
      </svg>
    );
  }

  // Swift / SwiftUI
  if (key.includes("swift")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M18.8 14.8c.9-2.8-.2-6.5-3.3-9.3 1.2 2.4.9 5-.6 6.8-2.4-1.5-5.3-4-7.6-6.6 1.1 2.5 2.8 4.8 4.6 6.6-2.3-.9-4.5-2.4-6.4-4.2 1.2 2.6 3.5 5 6.4 6.5-2.4.9-5.1.8-7.4-.3 2.5 2.7 6.5 4 10.4 3.2 1.4-.3 2.6.2 3.8 1.2.4-1.4.4-2.8.1-3.9Z" />
      </svg>
    );
  }

  // WidgetKit / AppIntents
  if (key.includes("widget") || key.includes("appintents")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
      </svg>
    );
  }

  // Vercel / Vercel Cron
  if (key.includes("vercel")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M12 4.5 20.5 19h-17L12 4.5Z" />
      </svg>
    );
  }

  // WebGL Shader
  if (key.includes("webgl")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z" />
        <path d="M12 12 20 7.5M12 12v9M12 12 4 7.5" />
      </svg>
    );
  }

  // CSS3
  if (key.includes("css")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M4.5 4h15l-1.3 13.5L12 20l-6.2-2.5L4.5 4Z" />
        <path d="M8.5 8.5h7l-.5 5-3 1-3-1-.2-1.8" />
      </svg>
    );
  }

  // Figma
  if (key.includes("figma")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M9.5 3.5h2.5v5.5H9.5a2.75 2.75 0 1 1 0-5.5Z" />
        <path d="M12 3.5h2.5a2.75 2.75 0 1 1 0 5.5H12V3.5Z" />
        <path d="M9.5 9h2.5v5.5H9.5a2.75 2.75 0 1 1 0-5.5Z" />
        <circle cx="14.75" cy="11.75" r="2.75" />
        <path d="M9.5 14.5H12v2.75a2.75 2.75 0 1 1-2.5-2.75Z" />
      </svg>
    );
  }

  // Zod 4
  if (key.includes("zod")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M12 3.5 19.5 6.8v5.4c0 4.3-3.1 7.6-7.5 8.8-4.4-1.2-7.5-4.5-7.5-8.8V6.8L12 3.5Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }

  // Telegram Bot API
  if (key.includes("telegram")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <path d="M20.5 4.5 3.5 11.2l5.8 2.1 2.2 5.7 3.3-3.6 4.2 3.1 1.5-14Z" />
        <path d="m9.3 13.3 11.2-8.8" />
      </svg>
    );
  }

  // Clean geometric code-brackets fallback for conceptual tags
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m8.5 7.5-4.5 4.5 4.5 4.5" />
      <path d="m15.5 7.5 4.5 4.5-4.5 4.5" />
      <path d="m13.5 6-3 12" />
    </svg>
  );
}
