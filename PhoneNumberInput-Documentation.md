# PhoneNumberInput Component Documentation

## Overview

The `PhoneNumberInput` component is a sophisticated phone number input solution built with Mantine v8 that provides international phone number entry with country selection, flag display, and flexible formatting options.

## Component Structure

### Main Component: `PhoneNumberInput.tsx`

**Location**: `src/components/phone/PhoneNumberInput.tsx`

A compound input component that combines:
- Country selection dropdown with flags and calling codes
- Phone number input field (text or numeric mode)
- Intelligent filtering and search capabilities
- Internationalization support

### Data Files

#### 1. `calling-codes.ts`
**Location**: `src/components/data/calling-codes.ts`

Contains country calling code mappings and ISO2 country codes.

#### 2. `language-countries.ts`
**Location**: `src/components/data/language-countries.ts`

Maps languages to countries that speak those languages for filtering purposes.

## Core Interfaces

### PhoneValue
```typescript
interface PhoneValue {
  country: string;      // ISO2 country code (e.g., "US", "GB")
  phoneNumber: string;  // Local phone number without country code
}
```

### PhoneNumberInputProps
```typescript
interface PhoneNumberInputProps extends Omit<SelectProps, 'data' | 'filter' | 'renderOption' | 'value' | 'onChange'> {
  value: PhoneValue;
  onChange: (v: PhoneValue) => void;
  locale?: string;                    // Locale for country name display (default: 'en')
  whiteList?: string[];              // Only show these countries
  blackList?: string[];              // Hide these countries
  priorityList?: string[];           // Show these countries at the top
  labelFormat?: 'name' | 'dial';     // Show country name or dial code
  showFlags?: boolean;               // Display country flags (default: true)
  filterByLanguage?: boolean;        // Filter countries by locale language
  numericMode?: boolean;             // Use NumberInput instead of TextInput
  numberInputProps?: Omit<NumberInputProps, 'value' | 'onChange'>;
  textInputProps?: Omit<TextInputProps, 'value' | 'onChange'>;
  countrySelectWidth?: string | number; // Width of country selector (default: 200)
}
```

## Key Features

### 1. Country Selection
- **Flag Display**: PNG flags from flagcdn.com (72x54px)
- **Search**: Real-time filtering by country name, ISO code, or dial code
- **Internationalization**: Country names displayed in specified locale
- **Custom Rendering**: Flags + country names + dial codes in dropdown

### 2. Phone Number Input
- **Dual Mode**: Text input (default) or numeric input
- **Visual Dial Code**: Shows selected country's calling code as left section
- **Dynamic Width**: Dial code section adjusts based on code length
- **Input Validation**: Proper input modes and types for mobile keyboards

### 3. Filtering & Prioritization
- **White/Black Lists**: Include or exclude specific countries
- **Priority List**: Pin important countries to the top
- **Language Filtering**: Show only countries that speak the selected language
- **Real-time Search**: Deferred search with performance optimization

### 4. Performance Optimizations
- **Memoized Data**: Country list computed only when dependencies change
- **Deferred Search**: Uses React's `useDeferredValue` for smooth typing
- **Display Names Cache**: Caches `Intl.DisplayNames` instances per locale
- **Efficient Filtering**: Pre-computed sets for fast lookups

## Data Structure Details

### Calling Codes (`calling-codes.ts`)

```typescript
interface CountryMeta {
  cc: string;   // E.164 calling code without '+' (e.g., "1", "971", "1-268")
}

const CALLING_CODES: Record<Iso2, CountryMeta> = {
  US: { cc: "1" },
  AE: { cc: "971" },
  AG: { cc: "1-268" },  // Supports extension codes
  // ... 40+ countries included
};

const ISO2_CODES: string[] = Object.keys(CALLING_CODES).sort();
```

**Features**:
- Supports both simple codes (`"1"`) and extension codes (`"1-268"`)
- Alphabetically sorted ISO2 codes for consistent ordering
- Covers major countries and territories

### Language Countries (`language-countries.ts`)

```typescript
const LANGUAGE_COUNTRIES: Record<string, string[]> = {
  en: ['US', 'GB', 'CA', 'AU', ...],  // 50+ English-speaking countries
  ar: ['SA', 'AE', 'EG', 'IQ', ...],  // Arabic-speaking countries
  fr: ['FR', 'CA', 'BE', 'CH', ...],  // French-speaking countries
  es: ['ES', 'MX', 'AR', 'CO', ...],  // Spanish-speaking countries
  // ... 12 languages total
};
```

**Supported Languages**:
- English (en) - 50+ countries
- Arabic (ar) - 23 countries  
- French (fr) - 38 countries
- Spanish (es) - 23 countries
- German (de) - 6 countries
- Chinese (zh) - 6 regions
- Japanese (ja) - 1 country
- Russian (ru) - 12 countries
- Portuguese (pt) - 9 countries
- Italian (it) - 5 countries
- Dutch (nl) - 7 countries
- Hindi (hi) - 3 countries
- Turkish (tr) - 2 countries
- Korean (ko) - 2 countries

## Usage Examples

### Basic Usage
```typescript
const [phone, setPhone] = useState<PhoneValue>({ country: 'US', phoneNumber: '' });

<PhoneNumberInput
  value={phone}
  onChange={setPhone}
/>
```

### Advanced Configuration
```typescript
<PhoneNumberInput
  value={phone}
  onChange={setPhone}
  locale="fr"
  priorityList={['US', 'CA', 'GB']}
  blackList={['KP']}
  filterByLanguage={true}
  numericMode={true}
  showFlags={true}
  labelFormat="name"
  countrySelectWidth={250}
  numberInputProps={{ 
    placeholder: "Numéro local",
    size: "md" 
  }}
/>
```

### E.164 Formatting
```typescript
import { toE164 } from './PhoneNumberInput';

const e164Number = toE164(phone);
// Result: "+1234567890" for US number
```

## Utility Functions

### `getRegionDisplayName(iso2: string, locale: string): string`
- Uses `Intl.DisplayNames` for localized country names
- Caches display name instances for performance
- Fallback to ISO2 code if display name unavailable

### `flagSvgUrl(iso2: string): string`
- Generates flag image URLs from flagcdn.com
- Returns 72x54px PNG format
- Lowercase ISO2 code required

### `toE164(value: PhoneValue): string`
- Converts PhoneValue to E.164 international format
- Strips non-digit characters from local number
- Returns empty string if no calling code found

## Component Architecture

### State Management
- **Internal Search State**: Manages country dropdown search
- **Deferred Search**: Performance optimization for real-time filtering
- **Controlled/Uncontrolled**: Supports both search control patterns

### Rendering Strategy
- **Custom Option Renderer**: Displays flags, names, and dial codes
- **Responsive Layout**: Flexible width allocation between country and phone inputs
- **Accessibility**: Proper ARIA labels and semantic HTML

### Performance Considerations
- **Memoized Data Processing**: Expensive filtering operations cached
- **Efficient Search**: Pre-computed filter sets and deferred updates
- **Minimal Re-renders**: Strategic use of React optimization hooks

## Dependencies

### Mantine Components Used
- `Select` - Country dropdown with search and custom rendering
- `TextInput` / `NumberInput` - Phone number entry
- `Avatar` - Flag display with fallback
- `Group` / `Box` - Layout and spacing
- `Text` - Typography and labels

### External Dependencies
- `Intl.DisplayNames` - Browser API for localized country names
- `flagcdn.com` - External flag image service

## Browser Support

- **Modern Browsers**: Full feature support
- **Intl.DisplayNames**: Supported in Chrome 81+, Firefox 70+, Safari 14+
- **Fallback**: Uses ISO2 codes when Intl.DisplayNames unavailable
- **Mobile**: Optimized input modes for mobile keyboards

## Customization Points

### Behavior
- Configurable search behavior
- Flexible filtering options
- Customizable country prioritization
- Input mode selection (text vs numeric)

### Data
- Extensible country code mappings
- Customizable language-country associations
- Support for regional calling code variations
