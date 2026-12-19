import { Gamepad2 } from 'lucide-react';
import type { NavSection } from './Navbar';

interface FooterProps {
  onNavigate: (section: NavSection) => void;
  onSelectCategory: (catId: 'action' | 'adventure' | 'puzzle' | 'racing' | 'sports' | 'multiplayer') => void;
}

export function Footer({ onNavigate, onSelectCategory }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-white/[0.07] bg-[#060810]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="inline-flex items-center gap-2.5 text-white font-display font-extrabold text-xl mb-3">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-violet-600 flex items-center justify-center">
                <Gamepad2 className="w-4 h-4 text-white" />
              </span>
              <span>
                Game<span className="text-sky-400">Zone</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              منصة ألعاب عربية حديثة تجمع ألعاب المتصفح السريعة، التصنيفات المتنوعة، ومجتمع اللاعبين في واجهة واحدة أنيقة.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white mb-4">الأقسام</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-sky-300 transition-colors cursor-pointer">
                  الرئيسية
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('games')} className="hover:text-sky-300 transition-colors cursor-pointer">
                  الألعاب
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('popular')} className="hover:text-sky-300 transition-colors cursor-pointer">
                  الأكثر شعبية
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('categories')} className="hover:text-sky-300 transition-colors cursor-pointer">
                  التصنيفات
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white mb-4">أبرز التصنيفات</h3>
            <ul className="grid grid-cols-2 gap-2.5 text-sm text-slate-400">
              {[
                { id: 'action' as const, label: 'أكشن' },
                { id: 'adventure' as const, label: 'مغامرات' },
                { id: 'puzzle' as const, label: 'ألغاز' },
                { id: 'racing' as const, label: 'سباقات' },
                { id: 'sports' as const, label: 'رياضة' },
                { id: 'multiplayer' as const, label: 'ألعاب جماعية' },
              ].map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => onSelectCategory(cat.id)}
                    className="hover:text-sky-300 transition-colors cursor-pointer"
                  >
                    {cat.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} GameZone. جميع الحقوق محفوظة.</p>
          <p>مصممة لتجربة لعب سريعة ومتجاوبة على الجوال والكمبيوتر.</p>
        </div>
      </div>
    </footer>
  );
}
