import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export default function LanguageSelector() {
    const { i18n } = useTranslation();

    const languages = [
        { code: 'en', name: 'English', nativeName: 'English' },
        { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' },
        { code: 'mr', name: 'Marathi', nativeName: 'मराठी' }
    ];

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
        localStorage.setItem('language', lng);
    };

    return (
        <div className="relative group">
            <button className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors text-sm font-medium px-3 py-2 rounded-lg hover:bg-slate-50/50">
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline">{languages.find(l => l.code === i18n.language)?.nativeName || 'English'}</span>
            </button>
            
            {/* Dropdown */}
            <div className="absolute right-0 mt-2 w-40 bg-white border border-slate-200 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                {languages.map((lang) => (
                    <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors first:rounded-t-lg last:rounded-b-lg ${
                            i18n.language === lang.code
                                ? 'bg-blue-600/10 text-blue-600'
                                : 'text-slate-700 hover:bg-slate-50/50 hover:text-slate-900'
                        }`}
                    >
                        {lang.nativeName}
                    </button>
                ))}
            </div>
        </div>
    );
}
