import React from 'react';
import {
  Group, Text, Image, type ComboboxItem,
} from '@mantine/core';

type Row = ComboboxItem & {
  value: string;
  label: string;
  dial: string;
  svg?: string;
};

interface CountryOptionRendererProps {
  option: ComboboxItem;
  showFlags: boolean;
  showDialCodes: boolean;
}

export function CountryOptionRenderer({
  option,
  showFlags,
  showDialCodes,
}: CountryOptionRendererProps) {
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
}
