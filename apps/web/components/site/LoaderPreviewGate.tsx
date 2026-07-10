'use client';

import { useEffect, useState } from 'react';
import { BrandLoader } from '@/components/site/BrandLoader';

type LoaderPreviewGateProps = {
  delayMs: number;
  children: React.ReactNode;
};

export function LoaderPreviewGate({
  delayMs,
  children,
}: LoaderPreviewGateProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setReady(true);
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [delayMs]);

  if (!ready) {
    return (
      <main className="brand-loader-screen">
        <BrandLoader />
      </main>
    );
  }

  return <>{children}</>;
}
