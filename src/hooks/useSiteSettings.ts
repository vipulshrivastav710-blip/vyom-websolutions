"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_BRAND,
  DEFAULT_BUSINESSOS,
  DEFAULT_CONTACT,
  DEFAULT_HOMEPAGE,
  DEFAULT_SOCIAL,
} from "@/config/site";
import {
  fetchPublicRestJson,
  invalidatePublicCache,
  readCachedValue,
} from "@/lib/supabase/public-rest";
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

const SETTINGS_CACHE_KEY = "site_settings_public";
const SETTINGS_KEYS =
  "brand,contact,social,homepage,businessos_product,businessos_updates,services_catalog";

type SettingRowLite = {
  setting_key: string;
  setting_value: unknown;
};

function mergeObj<T extends object>(base: T, raw: unknown): T {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  return { ...base, ...(raw as Partial<T>) };
}

function hydrateSettings(rows: SettingRowLite[] | null): PublicSiteSettings {
  if (!rows || rows.length === 0) return FALLBACK_SETTINGS;

  const map = new Map<string, unknown>();
  for (const row of rows) {
    map.set(row.setting_key, row.setting_value);
  }

  const contact = mergeObj(DEFAULT_CONTACT, map.get("contact"));
  if (!contact.whatsapp_number && DEFAULT_CONTACT.whatsapp_number) {
    contact.whatsapp_number = DEFAULT_CONTACT.whatsapp_number;
  }

  return {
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
}

export function invalidateSiteSettingsCache() {
  invalidatePublicCache(SETTINGS_CACHE_KEY);
}

export function useSiteSettings(): PublicSiteSettings {
  const [settings, setSettings] = useState<PublicSiteSettings>(FALLBACK_SETTINGS);

  useEffect(() => {
    let active = true;

    const cached = readCachedValue<SettingRowLite[]>(SETTINGS_CACHE_KEY);
    if (cached?.data && cached.data.length > 0) {
      const hydrated = hydrateSettings(cached.data);
      const t = window.setTimeout(() => {
        if (active) setSettings(hydrated);
      }, 0);
      if (Date.now() - cached.timestamp < 120_000) {
        return () => {
          active = false;
          window.clearTimeout(t);
        };
      }
    }

    fetchPublicRestJson<SettingRowLite[]>(
      SETTINGS_CACHE_KEY,
      `site_settings?select=setting_key,setting_value&setting_key=in.(${SETTINGS_KEYS})`,
      { ttlMs: 120_000, timeoutMs: 4500 },
    ).then((rows) => {
      if (!active || !rows) return;
      setSettings(hydrateSettings(rows));
    });

    return () => {
      active = false;
    };
  }, []);

  return settings;
}
