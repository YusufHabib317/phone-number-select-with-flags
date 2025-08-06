import React, { useMemo, useState } from 'react';
import {
  Button, Grid, Select, Stack, Title, Group, Text, Box, Paper, Alert,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { PhoneInput, toE164, type PhoneValue } from '../src/components/phone2';
import { CaseContainer } from '../src/components/demo/CaseContainer';
import { TechnicalNotes } from '../src/components/demo/TechnicalNotes';

// Configuration arrays for different filtering scenarios
const europeanCountries = ['GB', 'IE', 'FR', 'DE', 'IT', 'ES', 'NL', 'BE', 'AT', 'CH'];
const middleEastCountries = ['AE', 'SA', 'EG', 'QA', 'KW', 'BH', 'OM', 'JO', 'LB'];
const asianCountries = ['CN', 'JP', 'KR', 'IN', 'SG', 'MY', 'TH', 'VN', 'PH'];
const territoryBlacklist = ['GF', 'GP', 'MQ', 'RE', 'YT', 'BL', 'MF', 'NC', 'PF', 'WF'];

export default function PhoneDemoPage() {
  const [locale, setLocale] = useState('en');
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const form = useForm({
    initialValues: {
      case1: { country: '', phoneNumber: '' }, // Language filtering only
      case2: { country: '', phoneNumber: '' }, // Language + Priority
      case3: { country: '', phoneNumber: '' }, // Whitelist only
      case4: { country: '', phoneNumber: '' }, // Whitelist + Blacklist
      case5: { country: '', phoneNumber: '' }, // Priority only
      case6: { country: '', phoneNumber: '' }, // Blacklist only
      case7: { country: '', phoneNumber: '' }, // All filters combined
      case8: { country: '', phoneNumber: '' }, // No filters (all countries)
    },
  });

  const handleSubmit = form.onSubmit((values) => {
    const e164Data = Object.entries(values).reduce((acc, [key, phoneValue]) => {
      acc[key] = {
        ...phoneValue,
        e164: toE164(phoneValue),
      };
      return acc;
    }, {} as Record<string, PhoneValue & { e164: string }>);

    // Show success message with the actual data
    const dataString = JSON.stringify(e164Data, null, 2);
    setSubmitMessage(`✅ Form submitted successfully!\n\nSubmitted Data:\n${dataString}`);

    // Also log to console
    // eslint-disable-next-line no-console
    console.log('Phone data with E.164 formatting:', e164Data);

    // Clear the message after 10 seconds (longer since there's more content)
    setTimeout(() => setSubmitMessage(null), 10000);
  });

  const languageOptions = [
    { value: 'en', label: 'English' },
    { value: 'ar', label: 'العربية (Arabic)' },
    { value: 'fr', label: 'Français (French)' },
    { value: 'es', label: 'Español (Spanish)' },
    { value: 'de', label: 'Deutsch (German)' },
    { value: 'zh', label: '中文 (Chinese)' },
    { value: 'ja', label: '日本語 (Japanese)' },
    { value: 'ru', label: 'Русский (Russian)' },
    { value: 'pt', label: 'Português (Portuguese)' },
    { value: 'it', label: 'Italiano (Italian)' },
  ];

  const summary = useMemo(() => JSON.stringify(
    Object.entries(form.values).reduce((acc, [key, phoneValue]) => {
      acc[key] = {
        country: phoneValue.country,
        localNumber: phoneValue.phoneNumber,
        e164Format: toE164(phoneValue),
      };
      return acc;
    }, {} as Record<string, { country: string; localNumber: string; e164Format: string }>),
    null,
    2,
  ), [form.values]);

  return (
    <Stack p="lg" gap="xl">
      <Box>
        <Title order={2} ta="center" mb="sm">PhoneNumberInput - All Filtering Cases Demo</Title>
        <Text ta="center" c="dimmed" size="sm">
          Comprehensive demonstration of all filtering combinations for business review
        </Text>
      </Box>

      <Paper shadow="md" p="lg" radius="md" style={{ border: '2px solid var(--mantine-color-gray-4)' }}>
        <Group justify="center" mb="lg">
          <Select
            label="Display Language / Locale"
            placeholder="Select language"
            data={languageOptions}
            value={locale}
            onChange={(value) => setLocale(value || 'en')}
            w={280}
          />
          <Box>
            <Text size="sm" c="dimmed" mt="xl">
              • Country names display in selected language (Intl.DisplayNames)
              <br />
              • Language filtering shows countries that speak this language
              <br />
              • All filtering combinations work independently
            </Text>
          </Box>
        </Group>
      </Paper>

      <form onSubmit={handleSubmit}>
        <Grid>
          {/* Case 1: Language Filter Only */}
          <Grid.Col span={{ base: 12, md: 6, lg: 4 }}>
            <CaseContainer
              title="Case 1: Language Filter"
              badge="Language Only"
              description="Shows only countries that speak the selected language."
            >
              <PhoneInput
                value={form.values.case1}
                onChange={(v) => form.setFieldValue('case1', v)}
                locale={locale}
                filterByLanguage
                showCountryNames={false}
              />
            </CaseContainer>
          </Grid.Col>

          {/* Case 2: Language + Priority */}
          <Grid.Col span={{ base: 12, md: 6, lg: 4 }}>
            <CaseContainer
              title="Case 2: Language + Priority"
              badge="Language + Priority"
              description="Language filtering with priority countries at top."
            >
              <PhoneInput
                value={form.values.case2}
                onChange={(v) => form.setFieldValue('case2', v)}
                locale={locale}
                priorityList={middleEastCountries}
              />
            </CaseContainer>
          </Grid.Col>

          {/* Case 3: Whitelist Only */}
          <Grid.Col span={{ base: 12, md: 6, lg: 4 }}>
            <CaseContainer
              title="Case 3: Whitelist Only"
              badge="Whitelist"
              description="Shows ONLY specified countries. Overrides language filtering."
            >
              <PhoneInput
                value={form.values.case3}
                onChange={(v) => form.setFieldValue('case3', v)}
                locale={locale}
                whiteList={europeanCountries}
              />
            </CaseContainer>
          </Grid.Col>

          {/* Case 4: Whitelist + Blacklist */}
          <Grid.Col span={{ base: 12, md: 6, lg: 4 }}>
            <CaseContainer
              title="Case 4: Whitelist + Blacklist"
              badge="White + Black"
              description="Start with whitelist, then remove blacklisted countries."
            >
              <PhoneInput
                value={form.values.case4}
                onChange={(v) => form.setFieldValue('case4', v)}
                locale={locale}
                whiteList={[...europeanCountries, ...territoryBlacklist]}
                blackList={territoryBlacklist}
              />
            </CaseContainer>
          </Grid.Col>

          {/* Case 5: Priority Only */}
          <Grid.Col span={{ base: 12, md: 6, lg: 4 }}>
            <CaseContainer
              title="Case 5: Priority Only"
              badge="Priority"
              description="All countries available, but priority countries appear at the top."
            >
              <PhoneInput
                value={form.values.case5}
                onChange={(v) => form.setFieldValue('case5', v)}
                locale={locale}
                priorityList={asianCountries}
                showDialCodes
              />
            </CaseContainer>
          </Grid.Col>

          {/* Case 6: Blacklist Only */}
          <Grid.Col span={{ base: 12, md: 6, lg: 4 }}>
            <CaseContainer
              title="Case 6: Blacklist Only"
              badge="Blacklist"
              description="Shows all countries EXCEPT blacklisted ones."
            >
              <PhoneInput
                value={form.values.case6}
                onChange={(v) => form.setFieldValue('case6', v)}
                locale={locale}
                blackList={territoryBlacklist}
                textInputProps={{ placeholder: 'Numbers only' }}
              />
            </CaseContainer>
          </Grid.Col>

          {/* Case 7: All Filters Combined */}
          <Grid.Col span={{ base: 12, md: 6, lg: 4 }}>
            <CaseContainer
              title="Case 7: All Filters Combined"
              badge="All Filters"
              description="Language filter → Whitelist override → Blacklist removal → Priority ordering."
            >
              <PhoneInput
                value={form.values.case7}
                onChange={(v) => form.setFieldValue('case7', v)}
                locale={locale}
                whiteList={[...europeanCountries, ...middleEastCountries]}
                blackList={['EH', 'GI']}
                priorityList={['GB', 'FR', 'DE', 'AE', 'SA']}
              />
            </CaseContainer>
          </Grid.Col>

          {/* Case 8: No Filters */}
          <Grid.Col span={{ base: 12, md: 6, lg: 4 }}>
            <CaseContainer
              title="Case 8: No Filters"
              badge="All Countries"
              description="Complete global coverage - all 248+ countries available."
            >
              <PhoneInput
                value={form.values.case8}
                onChange={(v) => form.setFieldValue('case8', v)}
                locale="en"
                showFlags
                showDialCodes={false}
              />
            </CaseContainer>
          </Grid.Col>

          {/* Results Display */}
          <Grid.Col span={12}>
            <Paper shadow="lg" p="lg" radius="md" style={{ border: '2px solid var(--mantine-color-green-4)' }}>
              <Title order={4} c="green.7" mb="md">Business Data Summary</Title>
              <Text size="sm" mb="md" c="dimmed">
                Real-time preview of collected phone data with E.164 international formatting:
              </Text>
              <Box
                component="pre"
                style={{
                  backgroundColor: 'var(--mantine-color-gray-0)',
                  padding: '1rem',
                  borderRadius: '6px',
                  border: '1px solid var(--mantine-color-gray-3)',
                  fontSize: '0.85rem',
                  overflow: 'auto',
                  maxHeight: '400px',
                }}
              >
                {summary}
              </Box>
              {submitMessage && (
                <Alert color="green" mt="md" title="Form Submission Success">
                  <Box
                    component="pre"
                    style={{
                      backgroundColor: 'var(--mantine-color-gray-0)',
                      padding: '1rem',
                      borderRadius: '6px',
                      border: '1px solid var(--mantine-color-gray-3)',
                      fontSize: '0.8rem',
                      overflow: 'auto',
                      maxHeight: '300px',
                      whiteSpace: 'pre-wrap',
                      marginTop: '0.5rem',
                    }}
                  >
                    {submitMessage}
                  </Box>
                </Alert>
              )}
              <Group justify="center" mt="lg">
                <Button type="submit" size="lg" leftSection="📊">
                  SUBMIT
                </Button>
              </Group>
            </Paper>
          </Grid.Col>
        </Grid>
      </form>

      <TechnicalNotes />
    </Stack>
  );
}
