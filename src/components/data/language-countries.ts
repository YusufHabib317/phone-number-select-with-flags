// Mapping of languages to countries that speak or use those languages
export const LANGUAGE_COUNTRIES: Record<string, string[]> = {
  // English speaking countries
  en: [
    'US', 'GB', 'CA', 'AU', 'NZ', 'IE', 'ZA', 'IN', 'PK', 'NG', 'KE', 'UG', 'TZ', 'GH', 'ZW', 'BW', 'MW', 'ZM', 'SL', 'LR', 'GM', 'MT', 'CY', 'FJ', 'PG', 'SB', 'VU', 'WS', 'TO', 'TV',
    'KI', 'NR', 'PW', 'MH', 'FM', 'GU', 'AS', 'VI', 'PR', 'JM', 'TT', 'BB', 'GD', 'LC', 'VC', 'AG', 'DM', 'KN', 'BS', 'BZ', 'GY', 'SR', 'LS', 'SC', 'MU', 'RW', 'SS', 'GI', 'VG', 'KY',
    'TC', 'MS', 'PN', 'SH', 'FK', 'AI', 'BM', 'IO', 'GS', 'HM', 'UM', 'NF',
  ],

  // Arabic speaking countries
  ar: [
    'SA', 'AE', 'EG', 'IQ', 'JO', 'KW', 'LB', 'LY', 'MA', 'OM', 'PS', 'QA', 'SY', 'TN', 'YE', 'BH', 'DZ', 'SD', 'SO', 'DJ', 'KM', 'MR', 'TD', 'EH',
  ],

  // French speaking countries
  fr: [
    'FR', 'CA', 'BE', 'CH', 'LU', 'MC', 'SN', 'CI', 'ML', 'BF', 'NE', 'GN', 'TD', 'CF', 'CG', 'GA', 'CM', 'DJ', 'KM', 'MG', 'SC', 'VU', 'NC', 'PF', 'WF', 'PM', 'MQ', 'GP', 'GF', 'RE',
    'YT', 'BL', 'MF', 'BI', 'RW', 'CD', 'TG', 'BJ', 'HT', 'TF',
  ],

  // Spanish speaking countries
  es: [
    'ES', 'MX', 'AR', 'CO', 'PE', 'VE', 'CL', 'EC', 'GT', 'CU', 'BO', 'DO', 'HN', 'PY', 'SV', 'NI', 'CR', 'PA', 'UY', 'PR', 'GQ', 'AD', 'BZ', 'GI',
  ],

  // German speaking countries
  de: [
    'DE', 'AT', 'CH', 'LI', 'LU', 'BE',
  ],

  // Chinese speaking countries/regions
  zh: [
    'CN', 'TW', 'HK', 'MO', 'SG', 'MY',
  ],

  // Japanese speaking countries
  ja: [
    'JP',
  ],

  // Russian speaking countries
  ru: [
    'RU', 'BY', 'KZ', 'KG', 'TJ', 'UZ', 'TM', 'AM', 'AZ', 'GE', 'MD', 'UA',
  ],

  // Portuguese speaking countries
  pt: [
    'PT', 'BR', 'AO', 'MZ', 'GW', 'CV', 'ST', 'TL', 'MO',
  ],

  // Italian speaking countries
  it: [
    'IT', 'CH', 'SM', 'VA', 'MT',
  ],

  // Dutch speaking countries
  nl: [
    'NL', 'BE', 'SR', 'AW', 'CW', 'SX', 'BQ',
  ],

  // Hindi speaking countries
  hi: [
    'IN', 'NP', 'FJ',
  ],

  // Turkish speaking countries
  tr: [
    'TR', 'CY',
  ],

  // Korean speaking countries
  ko: [
    'KR', 'KP',
  ],
};

// Get countries for a specific language
export function getCountriesForLanguage(language: string): string[] {
  return LANGUAGE_COUNTRIES[language] || [];
}
