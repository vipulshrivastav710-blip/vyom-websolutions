"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_BRAND,
  DEFAULT_BUSINESSOS,
  DEFAULT_CONTACT,
  DEFAULT_HOMEPAGE,
  DEFAULT_SOCIAL,
} from "@/config/site";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  BrandSettings,
  BusinessOsSettings,
  BusinessOsUpdate,
  ContactSettings,
  HomepageSettings,
  ServiceCatalogItem,
  SocialSettings,
} from "@/types/database";

export interface PublicSiteSettings {
  brand: BrandSettings;
  contact: ContactSettings;
  social: SocialSettings;
  homepage: HomepageSettings;
  businessos: BusinessOsSettings;
  businessosUpdates: BusinessOsUpdate[];
  servicesCatalog: ServiceCatalogItem[];
  loadedFromDb: boolean;
}

const FALLBACK_SETTINGS: PublicSiteSettings = {
  brand: DEFAULT_BRAND,
  contact: DEFAULT_CONTACT,
  social: DEFAULT_SOCIAL,
  homepage: DEFAULT_HOMEPAGE,
  businessos: DEFAULT_BUSINESSOS,
  businessosUpdates: [],
  servicesCatalog: [],
  loadedFromDb: false,
};

let cachedSettings: PublicSiteSettings | null = null;
let inflightPromise: Promise<PublicSiteSettings> | null = null;

async function fetchPublicSettings(): Promise<PublicSiteSettings> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return FALLBACK_SETTINGS;

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("setting_key, setting_value")
      .in("setting_key", [
        "brand",
        "contact",
        "social",
        "homepage",
        "businessos_product",
        "businessos_updates",
        "services_catalog",
      ]);

    if (error || !data || data.length === 0) {
      return FALLBACK_SETTINGS;
    }

    const map = new Map<string, unknown>();
    for (const row of data) {
      map.set(row.setting_key as string, row.setting_value);
    }

    const mergeObj = <T extends object>(base: T, raw: unknown): T => {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
      return { ...base, ...(raw as Partial<T>) };
    };

    const contact = mergeObj(DEFAULT_CONTACT, map.get("contact"));
    if (!contact.whatsapp_number && DEFAULT_CONTACT.whatsapp_number) {
      contact.whatsapp_number = DEFAULT_CONTACT.whatsapp_number;
    }

    const resolved: PublicSiteSettings = {
      brand: mergeObj(DEFAULT_BRAND, map.get("brand")),
      contact,
      social: mergeObj(DEFAULT_SOCIAL, map.get("social")),
      homepage: mergeObj(DEFAULT_HOMEPAGE, map.get("homepage")),
      businessos: mergeObj(DEFAULT_BUSINESSOS, map.get("businessos_product")),
      businessosUpdates: Array.isArray(map.get("businessos_updates"))
        ? (map.get("businessos_updates") as BusinessOsUpdate[])
        : [],
      servicesCatalog: Array.isArray(map.get("services_catalog"))
        ? (map.get("services_catalog") as ServiceCatalogItem[])
        : [],
      loadedFromDb: true,
    };

    cachedSettings = resolved;
    return resolved;
  } catch {
    return FALLBACK_SETTINGS;
  }
}

export function invalidateSiteSettingsCache() {
  cachedSettings = null;
  inflightPromise = null;
}

export function useSiteSettings(): PublicSiteSettings {
  const [settings, setSettings] = useState<PublicSiteSettings>(
    cachedSettings ?? FALLBACK_SETTINGS,
  );

  useEffect(() => {
    let active = true;
    if (!inflightPromise) {
      inflightPromise = fetchPublicSettings();
    }
    inflightPromise.then((res) => {
      if (active) setSettings(res);
    });
    return () => {
      active = false;
    };
  }, []);

  return settings;
}
