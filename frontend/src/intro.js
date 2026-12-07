let seen = false;
try {
  seen = sessionStorage.getItem("intro_seen") === "1";
} catch {
  /* private mode: ignore */
}

// pending = the intro has not played yet in this visit
export const intro = { pending: !seen };
