import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();
  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="flex items-center justify-start">
      <div className="flex bg-gray-100 rounded-full p-1 shadow border border-gray-200">
        <button
          onClick={() => changeLanguage('pt')}
          className={`flex items-center gap-1 px-3 py-1 rounded-full transition-all duration-200 focus:outline-none ${
            i18n.language === 'pt' ? 'bg-indigo-600 text-white shadow' : 'bg-transparent text-gray-700'
          }`}
          aria-label="Português (Brasil)"
        >
          <span className="text-lg">🇧🇷</span>
          <span className="font-semibold text-xs">PT</span>
        </button>
        <button
          onClick={() => changeLanguage('en')}
          className={`flex items-center gap-1 px-3 py-1 rounded-full transition-all duration-200 focus:outline-none ${
            i18n.language === 'en' ? 'bg-indigo-600 text-white shadow' : 'bg-transparent text-gray-700'
          }`}
          aria-label="English (USA)"
        >
          <span className="text-lg">🇺🇸</span>
          <span className="font-semibold text-xs">EN</span>
        </button>
      </div>
    </div>
  );
};

export default LanguageSwitcher;
