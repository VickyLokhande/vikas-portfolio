'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';

export default function ContentRevalidator() {
  const router = useRouter();

  useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel('public-portfolio-content')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_content', filter: 'id=eq.1' },
        () => router.refresh(),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [router]);

  return null;
}
