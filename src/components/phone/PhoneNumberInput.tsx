import React, { useMemo, useState, useDeferredValue } from 'react';
import {
  Box,
  Group,
  NumberInput,
  Select,
  Text,
  TextInput,
  type OptionsFilter,
  type ComboboxItem,
  type NumberInputProps,
  type SelectProps,
  type TextInputProps,
  Image,
} from '@mantine/core';
import { CALLING_CODES, ISO2_CODES } from '../data/calling-codes';
import { LANGUAGE_COUNTRIES } from '../data/language-countries';

const dnCache = new Map<string, Intl.DisplayNames>();
function getRegionDisplayName(iso2: string, locale: string): string {
  const loc = locale || 'en';
  let dn = dnCache.get(loc);
  if (!dn) {
    dn = new Intl.DisplayNames([loc], { type: 'region' });
    dnCache.set(loc, dn);
  }
  return dn.of(iso2.toUpperCase()) ?? iso2.toUpperCase();
}

function flagSvgUrl(iso2: string): string {
  return `https://flagcdn.com/${iso2.toLowerCase()}.svg`;
}

export interface PhoneValue {
  country: string;
  phoneNumber: string;
}

type Row = ComboboxItem & {
  value: string;
  label: string;
  dial: string;
  svg?: string;
};

export interface PhoneNumberInputProps
  extends Omit<SelectProps, 'data' | 'filter' | 'renderOption' | 'value' | 'onChange'> {
  value: PhoneValue;
  onChange: (v: PhoneValue) => void;
  locale?: string;
  whiteList?: string[];
  blackList?: string[];
  priorityList?: string[];
  labelFormat?: 'name' | 'dial';
  showFlags?: boolean;
  showDialCodes?: boolean;
  filterByLanguage?: boolean;
  numericMode?: boolean;
  numberInputProps?: Omit<NumberInputProps, 'value' | 'onChange'>;
  textInputProps?: Omit<TextInputProps, 'value' | 'onChange'>;
}

export function PhoneNumberInputImpl(props: PhoneNumberInputProps) {
  const {
    value,
    onChange,
    locale = 'en',
    whiteList,
    blackList,
    priorityList,
    labelFormat = 'name',
    showFlags = true,
    showDialCodes = true,
    filterByLanguage = false,
    numericMode = false,
    numberInputProps,
    textInputProps,

    searchable = true,
    searchValue: controlledSearch,
    onSearchChange,
    ...selectRest
  } = props;

  const [internalSearch, setInternalSearch] = useState('');
  const search = controlledSearch ?? internalSearch;
  const deferredSearch = useDeferredValue(search);
  const rowsByIso2 = useMemo(() => {
    const map = new Map<string, Row>();
    for (const iso2 of ISO2_CODES) {
      const cc = CALLING_CODES[iso2]?.cc ?? '';
      const dial = cc ? `+${cc}` : '';
      const name = getRegionDisplayName(iso2, locale);
      map.set(iso2, {
        value: iso2,
        label: labelFormat === 'dial' ? dial : name,
        dial,
        svg: showFlags ? flagSvgUrl(iso2) : undefined,
      });
    }
    return map;
  }, [locale, labelFormat, showFlags]);

  const data: Row[] = useMemo(() => {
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

    const top = pinned.filter((c) => allowed.includes(c)).map((iso2) => rowsByIso2.get(iso2)!);
    const rest = allowed.filter((c) => !pinnedSet.has(c)).map((iso2) => rowsByIso2.get(iso2)!);

    const rows = [...top, ...rest];

    if (!deferredSearch) return rows;
    const q = deferredSearch.toLowerCase();

    // precompute lowercase label/value once per item for search speed
    return rows.filter((r) => r.label.toLowerCase().includes(q)
    || r.value.toLowerCase().includes(q)
    || r.dial.includes(q));
  }, [
  // NOTE: rowsByIso2 already depends on locale/labelFormat/showFlags
    rowsByIso2,
    locale,
    whiteList,
    blackList,
    priorityList,
    filterByLanguage,
    deferredSearch,
  ]);

  const passthroughFilter: OptionsFilter = useMemo(() => ({ options }) => options, []);

  // Custom option rendering (v8 uses renderOption)
  const renderCountryOption: SelectProps['renderOption'] = useMemo(() => ({ option }) => {
    const r = option as unknown as Row;
    return (
      <Group justify="space-between" flex="1" gap="sm" style={{ minHeight: '2.5rem' }} wrap="nowrap">
        <Group gap="sm" flex="1" wrap="nowrap">
          {showFlags && (
            <div style={{
              minWidth: '1.8rem', display: 'flex', justifyContent: 'center', alignItems: 'center',
            }}
            >
              <Image
                src={r.svg}
                alt={`${r.label} flag`}
                loading="lazy"
                style={{
                  width: '24px',
                  height: '16px',
                  borderRadius: '2px',
                  objectFit: 'cover',
                  border: '1px solid var(--mantine-color-gray-3)',
                }}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            </div>
          )}
          <Text size="sm" lineClamp={1} flex="1" style={{ minWidth: 0 }}>
            {r.label}
          </Text>
        </Group>
        {showDialCodes && (
          <Text size="xs" c="dimmed" style={{ flexShrink: 0, fontFamily: 'monospace', minWidth: 'fit-content' }}>
            {r.dial}
          </Text>
        )}
      </Group>
    );
  }, [showFlags, showDialCodes]);

  const dial = useMemo(() => {
    const cc = CALLING_CODES[value?.country?.toUpperCase()]?.cc;
    return cc ? `+${cc}` : '';
  }, [value?.country]);

  const leftSection = useMemo(
    () => (dial ? (
      <Box
        component="span"
        style={{
          color: 'var(--mantine-color-dimmed)',
          fontSize: 'var(--mantine-font-size-sm)',
          fontFamily: 'monospace',
        }}
      >
        {dial}
      </Box>
    ) : undefined),
    [dial],
  );

  const leftSectionWidth = useMemo(
    () => (dial ? Math.max(40, dial.length * 8 + 16) : undefined),
    [dial],
  );
  const numericValue = value.phoneNumber === '' ? undefined : Number(value.phoneNumber);
  const safeNumeric = Number.isFinite(numericValue) ? numericValue : undefined;
  const phoneControl = numericMode ? (
    <NumberInput
      label="Phone"
      placeholder="Local number"
      hideControls
      value={safeNumeric}
      onChange={(v) => onChange({
        ...value,
        phoneNumber:
          v === undefined || v === null ? '' : String(v),
      })}
      thousandSeparator=""
      leftSection={
      dial && (
        <Box
          component="span"
          style={{
            color: 'var(--mantine-color-dimmed)',
            fontSize: 'var(--mantine-font-size-sm)',
            fontFamily: 'monospace',
          }}
        >
          {dial}
        </Box>
      )
    }
      leftSectionWidth={dial ? Math.max(40, dial.length * 8 + 16) : undefined}
      {...numberInputProps}
    />
  ) : (
    <TextInput
      type="tel"
      label="Phone"
      placeholder="Local number"
      value={value.phoneNumber}
      onChange={(e) => onChange({ ...value, phoneNumber: e.currentTarget.value })}
      inputMode="tel"
      leftSection={leftSection}
      leftSectionWidth={leftSectionWidth}
      leftSectionPointerEvents="none"
      {...textInputProps}
    />
  );

  const countrySelectLeftSection = useMemo(
    () => (showFlags && value.country ? (
      <Image
        src={flagSvgUrl(value.country)}
        alt={`${value.country} flag`}
        loading="lazy"
        style={{
          width: '24px',
          height: '16px',
          borderRadius: '2px',
          objectFit: 'cover',
          border: '1px solid var(--mantine-color-gray-3)',
        }}
        onError={(e) => { e.currentTarget.style.display = 'none'; }}
      />
    ) : undefined),
    [showFlags, value.country],
  );

  const countrySelect = (
    <Select
      label="Country"
      placeholder="Select country"
      value={value.country}
      onChange={(iso2) => onChange({ ...value, country: iso2 ?? '' })}
      searchable={searchable}
      searchValue={search}
      onSearchChange={(v) => {
        setInternalSearch(v);
        onSearchChange?.(v);
      }}
      data={data}
      filter={passthroughFilter}
      renderOption={renderCountryOption}
      clearable
      nothingFoundMessage="No countries found"
      aria-label="Select country"
      comboboxProps={{ shadow: 'md', withinPortal: true }}
      leftSection={countrySelectLeftSection}
      leftSectionWidth={showFlags && value.country ? 36 : undefined}
      {...selectRest}
    />
  );

  return (
    <Group gap="sm" wrap="nowrap" align="flex-end">
      <Box style={{ width: 220, flexShrink: 0 }}>{countrySelect}</Box>
      <Box style={{ flex: 1, minWidth: 0 }}>{phoneControl}</Box>
    </Group>
  );
}

/** E.164 formatter (simple join without national formatting rules) */
export function toE164(v: PhoneValue): string {
  const cc = CALLING_CODES[v.country?.toUpperCase()]?.cc;
  if (!cc) return v.phoneNumber?.trim() || '';
  const local = (v.phoneNumber || '').replace(/[^\d]/g, '');
  return `+${cc}${local}`;
}

function areEqual(a: PhoneNumberInputProps, b: PhoneNumberInputProps) {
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

  if (!eqArr(a.whiteList, b.whiteList)) return false;
  if (!eqArr(a.blackList, b.blackList)) return false;
  if (!eqArr(a.priorityList, b.priorityList)) return false;

  return true;
}

export const PhoneNumberInput = React.memo(PhoneNumberInputImpl, areEqual);
