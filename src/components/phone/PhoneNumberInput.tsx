/* eslint-disable react/require-default-props */
import React, { useMemo, useState, useDeferredValue } from 'react';
import {
  Avatar,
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
  return `https://flagcdn.com/72x54/${iso2.toLowerCase()}.png`;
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
  filterByLanguage?: boolean;
  numericMode?: boolean;
  numberInputProps?: Omit<NumberInputProps, 'value' | 'onChange'>;
  textInputProps?: Omit<TextInputProps, 'value' | 'onChange'>;
  countrySelectWidth?: string | number;
}

export function PhoneNumberInput(props: PhoneNumberInputProps) {
  const {
    value,
    onChange,
    locale = 'en',
    whiteList,
    blackList,
    priorityList,
    labelFormat = 'name',
    showFlags = true,
    filterByLanguage = false,
    numericMode = false,
    numberInputProps,
    textInputProps,
    countrySelectWidth = 200,

    searchable = true,
    searchValue: controlledSearch,
    onSearchChange,
    ...selectRest
  } = props;

  // Search control for the country Select
  const [internalSearch, setInternalSearch] = useState('');
  const search = controlledSearch ?? internalSearch;
  const deferredSearch = useDeferredValue(search);

const data: Row[] = useMemo(() => {
  let base = ISO2_CODES;

  if (filterByLanguage && !whiteList) {
    const lang = (locale ?? 'en').split('-')[0].toLowerCase();
    const langSet = new Set((LANGUAGE_COUNTRIES[lang] ?? []).map((c) => c.toUpperCase()));
    base = base.filter((c) => langSet.has(c));
  }

  if (whiteList && whiteList.length > 0) {
    const w = new Set(whiteList.map((s) => s.toUpperCase()));
    base = base.filter((c) => w.has(c));
  }

  const blocked = new Set((blackList ?? []).map((s) => s.toUpperCase()));
  const allowed = base.filter((c) => !blocked.has(c));
  const allowedSet = new Set(allowed);

  const pinned = (priorityList ?? []).map((s) => s.toUpperCase());
  const pinnedSet = new Set(pinned);

  const mkRow = (iso2: string): Row => {
    const cc = CALLING_CODES[iso2]?.cc ?? '';
    const dial = cc ? `+${cc}` : '';
    const name = getRegionDisplayName(iso2, locale);
    return {
      value: iso2,
      label: labelFormat === 'dial' ? dial : name,
      dial,
      svg: showFlags ? flagSvgUrl(iso2) : undefined,
    };
  };

  const top  = pinned.filter((c) => allowedSet.has(c)).map(mkRow);
  const rest = base.filter((c) => allowedSet.has(c) && !pinnedSet.has(c)).map(mkRow);
  const rows = [...top, ...rest];

  if (!deferredSearch) return rows;
  const q = deferredSearch.toLowerCase();
  return rows.filter(
    (r) =>
      r.label.toLowerCase().includes(q) ||
      r.value.toLowerCase().includes(q) ||
      r.dial.includes(q)
  );
}, [
  locale,
  whiteList,
  blackList,
  priorityList,
  labelFormat,
  showFlags,
  filterByLanguage,
  deferredSearch,
]);


  // Mantine v8 filter signature: pass-through (we already filtered in useMemo)
  const passthroughFilter: OptionsFilter = ({ options }) => options;

  // Custom option rendering (v8 uses renderOption)
  const renderCountryOption: SelectProps['renderOption'] = ({ option }) => {
    const r = option as unknown as Row;
    return (
      <Group justify="space-between" flex="1" gap="sm" style={{ minHeight: '2.5rem' }} wrap="nowrap">
        <Group gap="sm" flex="1" wrap="nowrap">
          {showFlags && (
            <div style={{ minWidth: '1.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <Avatar src={r.svg} size="xs" alt={`${r.label} flag`} radius="xs">
                🏳️
              </Avatar>
            </div>
          )}
          <Text size="sm" lineClamp={1} flex="1" style={{ minWidth: 0 }}>
            {r.label}
          </Text>
        </Group>
        <Text size="xs" c="dimmed" style={{ flexShrink: 0, fontFamily: 'monospace', minWidth: 'fit-content' }}>
          {r.dial}
        </Text>
      </Group>
    );
  };

  const dial = (() => {
    const cc = CALLING_CODES[value?.country?.toUpperCase()]?.cc;
    return cc ? `+${cc}` : '';
  })();

  const phoneControl = numericMode ? (
    <NumberInput
      label="Phone"
      placeholder="Local number"
      hideControls
      thousandSeparator=""
      value={value.phoneNumber}
      onChange={(v) => onChange({ ...value, phoneNumber: String(v ?? '') })}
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
      inputMode="tel"
      {...textInputProps}
    />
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
      {...selectRest}
    />
  );

  return (
    <Group gap="sm" wrap="nowrap" align="flex-end">
      <Box style={{ width: countrySelectWidth, flexShrink: 0 }}>{countrySelect}</Box>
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
