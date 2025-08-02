import React, { useState } from 'react';
import { Button, Grid, Select, Stack, Title, Group, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { PhoneNumberInput, toE164 } from '../src/components/phone/PhoneNumberInput';

const priorityList = ['GB', 'IE', 'FR', 'DE', 'IT', 'ES'];
const blackList = ['GF', 'GP', 'MQ', 'RE', 'YT', 'BL', 'MF'];

export default function PerfPage() {
  const [locale, setLocale] = useState('en');
  const dn = new Intl.DisplayNames([locale], { type: 'region' });
  
  const form = useForm({
    initialValues: {
      phone: { country: '', phoneNumber: '' },
      phone2: { country: '', phoneNumber: '' },
    },
  });

  const handleSubmit = form.onSubmit((values) => {
    console.log('Phone data to save:', values);
    alert(`Saving phone data:\n${JSON.stringify(values, null, 2)}`);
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

  return (
    <Stack p="lg">
      <Title order={3}>Phone Fields - Save Country & National Number</Title>

      <Group mb="md">
        <Select
          label="Language / اللغة"
          placeholder="Select language"
          data={languageOptions}
          value={locale}
          onChange={(value) => setLocale(value || 'en')}
          w={250}
        />
        <Text size="sm" c="dimmed" mt="xl">
          Country names will display in the selected language using Intl.DisplayNames
          <br />
          Countries will be filtered to show only those that speak the selected language
        </Text>
      </Group>

      <form onSubmit={handleSubmit}>
        <Grid>

          <Grid.Col span={{ base: 12, md: 6 }}>
            <PhoneNumberInput
              value={form.values.phone}
              onChange={(v) => form.setFieldValue('phone', v)}
              locale={locale}
              filterByLanguage={true}
              priorityList={['AE', 'SA', 'EG']}
              countrySelectWidth={260}
            />
           <Text size="xs" c="dimmed" mt={4}>
             <em>
                Priority: {['AE', 'SA', 'EG'].join(', ')}; Excluded: {'none'}; Language
                filter: <strong>on</strong> (whitelist provided)
             </em>
        </Text>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <PhoneNumberInput
              value={form.values.phone2}
              onChange={(v) => form.setFieldValue('phone2', v)}
              locale={locale}
              filterByLanguage={false}
              whiteList={priorityList}
              blackList={blackList}
              countrySelectWidth={280}
            />
           <Text size="xs" c="dimmed" mt={4}>
            <em>
              White list: {priorityList.join(', ')}; Excluded: {blackList.join(', ')}; Language
              filter: <strong>off</strong> (whitelist provided)
            </em>
          </Text>
          </Grid.Col>
          <Grid.Col span={12}>
            <Stack gap="md">
              <Title order={5}>Current Phone Data:</Title>
              <Text component="pre" size="sm" style={{
                backgroundColor: 'var(--mantine-color-gray-0)',
                padding: '1rem',
                borderRadius: '4px',
                border: '1px solid var(--mantine-color-gray-3)'
              }}>
                {JSON.stringify(form.values, null, 2)}
              </Text>
              <Group justify="flex-end">
                <Button type="submit">Save Phone Data</Button>
              </Group>
            </Stack>
          </Grid.Col>
        </Grid>
      </form>
    </Stack>
  );
}
