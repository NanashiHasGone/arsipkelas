import type { Sumber } from "./types";

/** Detect the link source from its hostname. Users may always override it. */
export function detectSource(url: string): Sumber {
  const trimmed = url.trim();
  if (!trimmed) return "lainnya";
  let host = "";
  try {
    host = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`).hostname.toLowerCase();
  } catch {
    return "lainnya";
  }

  if (host === "drive.google.com" || host === "docs.google.com") return "drive";
  if (host.endsWith(".drive.google.com") || host.endsWith(".docs.google.com")) return "drive";
  if (host.includes("elearning") || host.includes("lms") || host.includes("moodle")) {
    return "elearning";
  }
  if (host === "wa.me" || host === "whatsapp.com" || host.endsWith(".whatsapp.com")) {
    return "whatsapp";
  }
  return "lainnya";
}
