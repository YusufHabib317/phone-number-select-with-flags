import React from 'react';
import {
  Paper, Title, Stack, Text,
} from '@mantine/core';

export function TechnicalNotes() {
  return (
    <Paper shadow="md" p="lg" radius="md" style={{ border: '2px solid var(--mantine-color-orange-3)', backgroundColor: 'var(--mantine-color-orange-0)' }}>
      <Title order={4} c="orange.8" mb="md">📋 Technical Notes for Business Review</Title>
      <Stack gap="sm">
        <Text size="sm">
          <strong>Filtering Order (Fixed Logic):</strong>
          {' '}
          Language Filter → Whitelist Override → Blacklist Removal → Priority Ordering
        </Text>
        <Text size="sm">
          <strong>Performance:</strong>
          {' '}
          All filtering uses optimized Set operations and memoization for smooth user experience
        </Text>
        <Text size="sm">
          <strong>Internationalization:</strong>
          {' '}
          Intl.DisplayNames API provides native country names in user&apos;s language
        </Text>
        <Text size="sm">
          <strong>Coverage:</strong>
          {' '}
          248+ countries supported with calling codes and flag display via flagcdn.com
        </Text>
      </Stack>
    </Paper>
  );
}
