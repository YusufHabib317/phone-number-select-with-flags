import React from 'react';
import {
  Paper, Group, Title, Badge, Text,
} from '@mantine/core';

type CaseContainerProps = {
  title: string;
  badge: string;
  description: string;
  children: React.ReactNode;
};

export const CaseContainer = React.memo(({
  title,
  badge,
  description,
  children,
}: CaseContainerProps) => (
  <Paper shadow="sm" p="md" radius="md" style={{ border: '2px solid var(--mantine-color-blue-2)' }}>
    <Group justify="space-between" mb="sm">
      <Title order={6} c="blue.7">{title}</Title>
      <Badge color="blue" variant="light">{badge}</Badge>
    </Group>
    <Text size="xs" c="dimmed" mb="md" style={{ lineHeight: 1.4 }}>
      {description}
    </Text>
    {children}
  </Paper>
));

CaseContainer.displayName = 'CaseContainer';
