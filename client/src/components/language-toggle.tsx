import React from 'react';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export default function LanguageToggle() {
  const { lang, setLang } = useI18n();

  return (
    <div className="flex items-center gap-2">
      <Button size="sm" variant="ghost" onClick={() => setLang(lang === 'en' ? 'hi' : 'en')} title={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}>
        <Globe className="w-4 h-4 mr-2" />
        <span className="hidden sm:inline">{lang.toUpperCase()}</span>
      </Button>
    </div>
  );
}
