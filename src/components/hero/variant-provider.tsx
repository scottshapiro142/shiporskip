'use client';

import { useEffect } from 'react';
import { setConfiguredVariant } from '@/lib/hero-variant';

interface VariantProviderProps {
  configuredVariant: string | null;
}

export function VariantProvider({ configuredVariant }: VariantProviderProps) {
  useEffect(() => {
    if (configuredVariant) {
      setConfiguredVariant(configuredVariant as any);
    }
  }, [configuredVariant]);

  return null;
}
