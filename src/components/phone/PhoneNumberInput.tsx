import React, { useMemo, useState, useDeferredValue } from 'react';
import {
  Box,
  Group,
  NumberInput,
  Select,
  TextInput,
  type OptionsFilter,
  type ComboboxItem,
  type NumberInputProps,
  type SelectProps,
  type TextInputProps,
  Image,
} from '@mantine/core';
import { CALLING_CODES, ISO2_CODES } from '../data/calling-codes';
import {
  getRegionDisplayName,
  flagSvgUrl,
  filterCountries,
  filterRowsBySearch,
  arePhoneInputPropsEqual,
  calculateLeftSectionWidth,
  getDialCode,
  type PhoneValue,
  toE164,
} from './helpers';
import { CountryOptionRenderer } from './CountryOptionRenderer';

// Re-export for backward compatibility
export { toE164, type PhoneValue };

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
    ISO2_CODES.forEach((iso2) => {
      const cc = CALLING_CODES[iso2]?.cc ?? '';
      const dial = cc ? `+${cc}` : '';
      const name = getRegionDisplayName(iso2, locale);
      map.set(iso2, {
        value: iso2,
        label: labelFormat === 'dial' ? dial : name,
        dial,
        svg: showFlags ? flagSvgUrl(iso2) : undefined,
      });
    });
    return map;
  }, [locale, labelFormat, showFlags]);

  const data: Row[] = useMemo(() => {
    const filteredCountries = filterCountries(
      locale,
      whiteList,
      blackList,
      priorityList,
      filterByLanguage,
    );

    const rows = filteredCountries.map((iso2) => rowsByIso2.get(iso2)!);

    return filterRowsBySearch(rows, deferredSearch);
  }, [
    rowsByIso2,
    locale,
    whiteList,
    blackList,
    priorityList,
    filterByLanguage,
    deferredSearch,
  ]);

  const passthroughFilter: OptionsFilter = useMemo(() => ({ options }) => options, []);

  // Use the extracted component for rendering options
  const renderCountryOption: SelectProps['renderOption'] = useMemo(() => function renderOption(renderProps: { option: ComboboxItem }) {
    return (
      <CountryOptionRenderer
        option={renderProps.option}
        showFlags={showFlags}
        showDialCodes={showDialCodes}
      />
    );
  }, [showFlags, showDialCodes]);

  const dial = useMemo(() => getDialCode(value?.country || '', CALLING_CODES), [value?.country]);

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

  const leftSectionWidth = useMemo(() => calculateLeftSectionWidth(dial), [dial]);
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
      leftSection={leftSection}
      leftSectionWidth={leftSectionWidth}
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

// Add defaultProps to satisfy react/require-default-props
PhoneNumberInputImpl.defaultProps = {
  locale: 'en',
  whiteList: undefined,
  blackList: undefined,
  priorityList: undefined,
  labelFormat: 'name',
  showFlags: true,
  showDialCodes: true,
  filterByLanguage: false,
  numericMode: false,
  numberInputProps: undefined,
  textInputProps: undefined,
};

export const PhoneNumberInput = React.memo(PhoneNumberInputImpl, arePhoneInputPropsEqual);
