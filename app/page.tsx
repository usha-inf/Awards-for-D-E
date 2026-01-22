'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [phase, setPhase] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPhase() {
      try {
        const response = await fetch('/api/app-settings');
        const data = await response.json();
        setPhase(data.phase);

        if (data.phase === 'nominations') {
          router.push('/nominate');
        } else if (data.phase === 'voting') {
          router.push('/vote');
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error('Failed to load phase:', error);
        setLoading(false);
      }
    }

    loadPhase();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50 py-12 px-4">
      <div className="max-w-2xl mx-auto text-center card">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          D&E Awards
        </h1>
        <p className="text-xl text-gray-600">
          The awards program is currently closed.
        </p>
        <p className="mt-4 text-gray-500">
          Please check back later.
        </p>
      </div>
    </div>
  );
}
