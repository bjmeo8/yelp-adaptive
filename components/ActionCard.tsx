
import React from 'react';
import { GenUICard } from '../types';

interface ActionCardProps {
  card: GenUICard;
  isSelected: boolean;
  onSelect: (card: GenUICard) => void;
}

const ActionCard: React.FC<ActionCardProps> = ({ card, isSelected, onSelect }) => {
  
  const isDanger = card.style === 'danger';
  const isMenu = card.image_source && card.image_source.length > 10;

  return (
    <button
      onClick={() => onSelect(card)}
      className={`
        relative overflow-hidden rounded-2xl text-left transition-all duration-300
        ${isMenu ? 'aspect-[4/5]' : 'aspect-video md:aspect-square lg:aspect-video'}
        ${isSelected 
          ? 'ring-4 ring-offset-2 scale-[0.97] z-10' 
          : 'hover:scale-[1.03] shadow-sm hover:shadow-lg border-2'
        }
        ${isDanger 
            ? isSelected ? 'ring-red-500 bg-red-50 border-red-500' : 'bg-white border-red-100 hover:border-red-400'
            : isSelected ? 'ring-yelp-orange bg-white border-yelp-orange shadow-xl' : 'bg-white border-gray-100'
        }
      `}
      aria-label={`Select ${card.label}`}
    >
      {/* Visual Feedback Overlay */}
      <div className={`absolute inset-0 transition-opacity duration-300 pointer-events-none ${isSelected ? 'bg-yelp-orange/5 opacity-100' : 'opacity-0'}`}></div>

      {isMenu ? (
        <>
            <div className="h-3/5 w-full overflow-hidden bg-gray-50 relative">
                <img 
                src={card.image_source} 
                alt="" 
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                }}
                />
                {card.icon && (
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-md border border-gray-100">
                    {card.icon}
                  </div>
                )}
            </div>
            <div className="h-2/5 p-4 flex flex-col justify-between">
                <h3 className="font-black text-gray-900 leading-tight line-clamp-2 text-sm md:text-base">
                  {card.label}
                </h3>
                <div className={`text-xs font-black uppercase tracking-widest ${isSelected ? 'text-yelp-orange' : 'text-gray-400'}`}>
                    {isSelected ? '✓ Ready' : 'Select'}
                </div>
            </div>
        </>
      ) : (
        <div className="p-5 flex flex-col h-full justify-between relative">
            <div className="flex justify-between items-start gap-2">
              <h3 className={`font-black text-lg md:text-xl leading-tight line-clamp-2 ${isDanger ? 'text-red-600' : 'text-gray-800'}`}>
                  {card.label}
              </h3>
              {card.icon && (
                <span className="text-3xl flex-shrink-0 drop-shadow-sm">{card.icon}</span>
              )}
            </div>
            
            <div className="flex justify-between items-end">
                {isDanger ? (
                    <span className="bg-red-600 text-white text-[10px] px-2 py-1 rounded-md font-black uppercase tracking-tighter">Urgent Need</span>
                ) : (
                    <div className={`transition-colors ${isSelected ? 'text-yelp-orange' : 'text-gray-200'}`}>
                       <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                    </div>
                )}
                {isSelected && (
                   <span className="text-[10px] font-black uppercase text-yelp-orange tracking-widest">Active</span>
                )}
            </div>
        </div>
      )}
    </button>
  );
};

export default ActionCard;
