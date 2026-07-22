"use client";

import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, type SiteSettings } from "./site-settings-defaults";

/**
 * Shared client-side hook for Navbar, ServicesPageHeader, and Footer.
 * Starts with the hardcoded defaults (so there's no flash of empty content)
 * and swaps in the saved settings once the fetch resolves — same pattern as
 * DynamicForm's field fetch.
 */
export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings")
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled && json.success) setSettings(json.data as SiteSettings);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  return settings;
}
