import { useNavigate } from 'react-router-dom';
import { ScannerIcon, OffersIcon, RecipesIcon } from '../icons/Icons';

export default function QuickActions() {
  const navigate = useNavigate();
  
  const actions = [
    { Icon: ScannerIcon, label: 'مسح كود', color: 'bg-[#429EBD]', path: '/scanner' },
    { Icon: OffersIcon, label: 'عروض', color: 'bg-[#429EBD]', path: '/offers' },
    { Icon: RecipesIcon, label: 'وصفات', color: 'bg-[#429EBD]', path: '/recipes' },
    { Icon: OffersIcon, label: 'مفضلة', color: 'bg-[#429EBD]', path: '/favorites' },
  ];
  
  return (
    <div className="px-4 sm:px-5 mt-5 sm:mt-6">
      <div className="grid grid-cols-4 gap-3 sm:gap-4">
        {actions.map((action, idx) => {
          const Icon = action.Icon;
          return (
            <button
              key={idx}
              onClick={() => navigate(action.path)}
              className={`${action.color} p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 active:scale-95 touch-manipulation`}
            >
              <div className="mb-2 sm:mb-3 flex justify-center">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center">
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                </div>
              </div>
              <div className="text-white text-[10px] sm:text-xs font-bold text-center">{action.label}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

