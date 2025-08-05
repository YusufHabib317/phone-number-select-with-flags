import { CALLING_CODES, ISO2_CODES } from '../data/calling-codes';
import { LANGUAGE_COUNTRIES } from '../data/language-countries';

const dnCache = new Map<string, Intl.DisplayNames>();

export function getRegionDisplayName(iso2: string, locale: string): string {
  const loc = locale || 'en';
  let dn = dnCache.get(loc);
  if (!dn) {
    dn = new Intl.DisplayNames([loc], { type: 'region' });
    dnCache.set(loc, dn);
  }
  return dn.of(iso2.toUpperCase()) ?? iso2.toUpperCase();
}

export function flagSvgUrl(iso2: string): string {
  return `https://flagcdn.com/${iso2.toLowerCase()}.svg`;
}

export interface PhoneValue {
  country: string;
  phoneNumber: string;
}

export function toE164(v: PhoneValue): string {
  const cc = CALLING_CODES[v.country?.toUpperCase()]?.cc;
  if (!cc) return v.phoneNumber?.trim() || '';
  const local = (v.phoneNumber || '').replace(/[^\d]/g, '');
  return `+${cc}${local}`;
}

// Helper function to filter countries based on various criteria
export function filterCountries(
  locale: string,
  whiteList?: string[],
  blackList?: string[],
  priorityList?: string[],
  filterByLanguage = false,
): string[] {
  let base = ISO2_CODES;

  if (filterByLanguage) {
    const lang = (locale ?? 'en').split('-')[0].toLowerCase();
    const langSet = new Set((LANGUAGE_COUNTRIES[lang] ?? []).map((c) => c.toUpperCase()));
    base = base.filter((c) => langSet.has(c));
  }

  if (whiteList && whiteList.length) {
    const w = new Set(whiteList.map((s) => s.toUpperCase()));
    base = base.filter((c) => w.has(c));
  }

  const blocked = new Set((blackList ?? []).map((s) => s.toUpperCase()));
  const allowed = base.filter((c) => !blocked.has(c));

  const pinned = (priorityList ?? []).map((s) => s.toUpperCase());
  const pinnedSet = new Set(pinned);

  const top = pinned.filter((c) => allowed.includes(c));
  const rest = allowed.filter((c) => !pinnedSet.has(c));

  return [...top, ...rest];
}

// Helper function to create row data for countries
export function createCountryRows(
  countries: string[],
  locale: string,
  labelFormat: 'name' | 'dial',
  showFlags: boolean,
) {
  return countries.map((iso2) => {
    const cc = CALLING_CODES[iso2]?.cc ?? '';
    const dial = cc ? `+${cc}` : '';
    const name = getRegionDisplayName(iso2, locale);
    return {
      value: iso2,
      label: labelFormat === 'dial' ? dial : name,
      dial,
      svg: showFlags ? flagSvgUrl(iso2) : undefined,
    };
  });
}

// Helper function to filter rows by search query
export function filterRowsBySearch(rows: Array<{ label: string; value: string; dial: string }>, searchQuery: string) {
  if (!searchQuery) return rows;
  const q = searchQuery.toLowerCase();
  return rows.filter((r) => r.label.toLowerCase().includes(q)
    || r.value.toLowerCase().includes(q)
    || r.dial.includes(q));
}

// Interface for props comparison
interface PhoneInputPropsForComparison {
  value: PhoneValue;
  locale?: string;
  labelFormat?: 'name' | 'dial';
  showFlags?: boolean;
  showDialCodes?: boolean;
  filterByLanguage?: boolean;
  numericMode?: boolean;
  whiteList?: string[];
  blackList?: string[];
  priorityList?: string[];
}

// Helper function for comparing PhoneNumberInput props for memoization
export function arePhoneInputPropsEqual(a: PhoneInputPropsForComparison, b: PhoneInputPropsForComparison) {
  if (a.value.country !== b.value.country) return false;
  if (a.value.phoneNumber !== b.value.phoneNumber) return false;

  // scalars
  if (a.locale !== b.locale) return false;
  if (a.labelFormat !== b.labelFormat) return false;
  if (a.showFlags !== b.showFlags) return false;
  if (a.showDialCodes !== b.showDialCodes) return false;
  if (a.filterByLanguage !== b.filterByLanguage) return false;
  if (a.numericMode !== b.numericMode) return false;

  // arrays (treat undefined and [] as equivalent only if both falsy)
  const eqArr = (x?: string[], y?: string[]) => (x === y)
    || (!!x && !!y && x.length === y.length && x.every((v, i) => v === y[i]));

  return eqArr(a.whiteList, b.whiteList)
    && eqArr(a.blackList, b.blackList)
    && eqArr(a.priorityList, b.priorityList);
}

// Helper function to calculate left section width
export function calculateLeftSectionWidth(dial: string): number | undefined {
  return dial ? Math.max(40, dial.length * 8 + 16) : undefined;
}

// Helper function to get dial code from country
export function getDialCode(country: string, callingCodes: Record<string, { cc: string }>): string {
  const cc = callingCodes[country?.toUpperCase()]?.cc;
  return cc ? `+${cc}` : '';
}
