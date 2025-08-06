import React, { useMemo, useCallback } from 'react';
import {
  TextInput, Select, Image, type SelectProps, type TextInputProps, Box,
} from '@mantine/core';
import { CALLING_CODES, ISO2_CODES } from '../data/calling-codes';
import { LANGUAGE_COUNTRIES } from '../data/language-countries';
import styles from './style.module.css';

// Types
export interface PhoneValue {
  country: string;
  phoneNumber: string;
}

type CountryOption = {
  value: string;
  label: string;
  countryLabel: string;
  dial: string;
  flag?: string;
  // eslint-disable-next-line no-underscore-dangle
  _tokens: string;
};

// Utils
const getRegionDisplayName = (iso2: string, locale: string): string => {
  try {
    const dn = new Intl.DisplayNames([locale], { type: 'region' });
    return dn.of(iso2.toUpperCase()) ?? iso2.toUpperCase();
  } catch {
    return iso2.toUpperCase();
  }
};

const flagSvgUrl = (iso2: string): string => `https://flagcdn.com/${iso2.toLowerCase()}.svg`;

const getDialCode = (country: string): string => {
  const cc = CALLING_CODES[country?.toUpperCase()]?.cc;
  return cc ? `+${cc}` : '';
};

export const toE164 = (value: PhoneValue): string => {
  const cc = CALLING_CODES[value.country?.toUpperCase()]?.cc;
  if (!cc) return value.phoneNumber?.trim() || '';
  const local = (value.phoneNumber || '').replace(/[^\d]/g, '');
  return `+${cc}${local}`;
};

// Country list filters
const filterCountries = (
  locale: string,
  whiteList?: string[],
  blackList?: string[],
  priorityList?: string[],
  filterByLanguage = false,
): string[] => {
  let countries = [...ISO2_CODES];

  if (filterByLanguage) {
    const lang = (locale ?? 'en').split('-')[0].toLowerCase();
    const langSet = new Set(
      (LANGUAGE_COUNTRIES[lang] ?? []).map((c) => c.toUpperCase()),
    );
    countries = countries.filter((c) => langSet.has(c));
  }

  if (whiteList?.length) {
    const whiteSet = new Set(whiteList.map((c) => c.toUpperCase()));
    countries = countries.filter((c) => whiteSet.has(c));
  }

  if (blackList?.length) {
    const blackSet = new Set(blackList.map((c) => c.toUpperCase()));
    countries = countries.filter((c) => !blackSet.has(c));
  }

  if (priorityList?.length) {
    const priorityUpper = priorityList.map((c) => c.toUpperCase());
    const prioritySet = new Set(priorityUpper);
    const priority = priorityUpper.filter((c) => countries.includes(c));
    const rest = countries.filter((c) => !prioritySet.has(c));
    countries = [...priority, ...rest];
  }

  return countries;
};

// Props
export interface PhoneInputProps {
  value: PhoneValue;
  onChange: (value: PhoneValue) => void;
  locale?: string;
  showFlags?: boolean;
  showDialCodes?: boolean;
  showCountryNames?: boolean;
  searchable?: boolean;
  placeholder?: string;
  disabled?: boolean;
  whiteList?: string[];
  blackList?: string[];
  priorityList?: string[];
  filterByLanguage?: boolean;
  className?: string;
  selectProps?: Omit<SelectProps, 'data' | 'value' | 'onChange'>;
  textInputProps?: Omit<TextInputProps, 'value' | 'onChange'>;
}

export function PhoneInput(props: PhoneInputProps) {
  const {
    value,
    onChange,
    locale = 'en',
    showFlags = true,
    showDialCodes = true,
    showCountryNames = true,
    searchable = true,
    placeholder = 'Local number',
    disabled = false,
    whiteList,
    blackList,
    priorityList,
    filterByLanguage = false,
    className,
    selectProps,
    textInputProps,
  } = props;

  // Base options (country name as canonical label)
  const baseOptions: CountryOption[] = useMemo(() => {
    const countries = filterCountries(
      locale,
      whiteList,
      blackList,
      priorityList,
      filterByLanguage,
    );
    return countries.map((iso2) => {
      const dial = getDialCode(iso2);
      const countryLabel = getRegionDisplayName(iso2, locale);
      return {
        value: iso2,
        label: countryLabel,
        countryLabel,
        dial,
        flag: showFlags ? flagSvgUrl(iso2) : undefined,
        // eslint-disable-next-line no-underscore-dangle
        _tokens: `${countryLabel.toLowerCase()}|${iso2.toLowerCase()}|${dial}`,
      };
    });
  }, [locale, showFlags, whiteList, blackList, priorityList, filterByLanguage]);

  const selectData: CountryOption[] = useMemo(
    () => baseOptions.map((o) => ({
      ...o,
      label: showCountryNames ? o.countryLabel : o.dial,
    })),
    [baseOptions, showCountryNames],
  );

  // Typing for Select "filter" payload/result using SelectProps utility types
  type FilterPayload = Parameters<NonNullable<SelectProps['filter']>>[0];
  type FilterResult = ReturnType<NonNullable<SelectProps['filter']>>;

  const filterFunction: SelectProps['filter'] = useCallback(
    (payload: FilterPayload): FilterResult => {
      const { options, search } = payload as unknown as {
        options: CountryOption[];
        search: string;
      };
      const q = search?.toLowerCase().trim();
      if (!q) return options as unknown as FilterResult;
      // eslint-disable-next-line no-underscore-dangle
      return options.filter((o) => o._tokens.includes(q)) as unknown as FilterResult;
    },
    [],
  );

  // Handlers
  const handleCountrySelect = useCallback(
    (country: string | null) => {
      onChange({ ...value, country: country || '' });
    },
    [value, onChange],
  );

  const handlePhoneChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange({ ...value, phoneNumber: e.target.value });
    },
    [value, onChange],
  );

  // Render each option (dropdown) – always show country name + dial
  type RenderOptionPayload = Parameters<NonNullable<SelectProps['renderOption']>>[0];

  const renderOption: SelectProps['renderOption'] = useCallback(
    (payload: RenderOptionPayload) => {
      const option = payload.option as unknown as CountryOption;
      return (
        <div className={styles.optionContainer}>
          <div className={styles.optionLeft}>
            {showFlags && option.flag && (
              <Image
                src={option.flag}
                alt={`${option.value} flag`}
                w={24}
                h={16}
                className={styles.optionFlag}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}
            <span className={styles.optionLabel}>{option.countryLabel}</span>
          </div>
          {showDialCodes && <span className={styles.optionDial}>{option.dial}</span>}
        </div>
      );
    },
    [showFlags, showDialCodes],
  );

  // Left sections
  const dialCode = useMemo(() => getDialCode(value.country), [value.country]);

  // Hide dial code in TextInput when showCountryNames === false
  const phoneLeftSection = useMemo(() => {
    if (!showCountryNames) return undefined;
    if (!dialCode) return undefined;
    return <span className={styles.dialCode}>{dialCode}</span>;
  }, [showCountryNames, dialCode]);

  const countryLeftSection = useMemo(() => {
    if (!showFlags || !value.country) return undefined;
    return (
      <Image
        src={flagSvgUrl(value.country)}
        alt={`${value.country} flag`}
        w={24}
        h={16}
        className={styles.flagImage}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    );
  }, [showFlags, value.country]);

  const countrySelectWidth = showCountryNames ? 240 : 120;

  return (
    <div className={`${styles.phoneContainer} ${className || ''}`}>
      <Box style={{ flex: `0 0 ${countrySelectWidth}px` }}>
        <Select
          label="Country"
          placeholder="Select country"
          value={value.country}
          onChange={handleCountrySelect}
          data={selectData as unknown as SelectProps['data']}
          searchable={searchable}
          filter={filterFunction}
          renderOption={renderOption}
          clearable
          disabled={disabled}
          leftSection={countryLeftSection}
          leftSectionWidth={showFlags && value.country ? 36 : undefined}
          comboboxProps={{
            withinPortal: true,
            position: 'bottom-start',
            width: 320,
          }}
          nothingFoundMessage="No countries found"
          className={styles.customSelect}
          {...selectProps}
        />
      </Box>

      <div className={styles.phoneWrapper}>
        <TextInput
          label="Phone"
          placeholder={placeholder}
          type="tel"
          value={value.phoneNumber}
          onChange={handlePhoneChange}
          disabled={disabled}
          leftSection={phoneLeftSection}
          leftSectionWidth={
            showCountryNames && dialCode
              ? Math.max(40, dialCode.length * 8 + 16)
              : undefined
          }
          leftSectionPointerEvents="none"
          className={styles.customTextInput}
          {...textInputProps}
        />
      </div>
    </div>
  );
}

PhoneInput.defaultProps = {
  locale: 'en',
  whiteList: undefined,
  blackList: undefined,
  priorityList: undefined,
  searchable: true,
  showFlags: true,
  showDialCodes: true,
  filterByLanguage: false,
  textInputProps: undefined,
  placeholder: '',
  disabled: false,
  className: undefined,
  selectProps: undefined,
  showCountryNames: true,
};

export default PhoneInput;
