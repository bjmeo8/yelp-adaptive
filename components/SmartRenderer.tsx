
import React, { useState, useEffect } from 'react';
import { GenUISchema, GenUICard, GenUISection, YelpBusiness } from '../types';
import ActionCard from './ActionCard';
import CommunicationStrip from './CommunicationStrip';
import { generateExtraCards } from '../services/geminiService';

interface SmartRendererProps {
  initialSchema: GenUISchema;
  business: YelpBusiness;
}

const SmartRenderer: React.FC<SmartRendererProps> = ({ initialSchema, business }) => {
  const [schema, setSchema] = useState<GenUISchema>(initialSchema);
  const [selectedCard, setSelectedCard] = useState<GenUICard | null>(null);
  const [activeModifiers, setActiveModifiers] = useState<string[]>([]);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState<string | null>(null);
  const [customRequest, setCustomRequest] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Sync state if initialSchema changes (new business)
  useEffect(() => {
    setSchema(initialSchema);
  }, [initialSchema]);

  const handleCardSelect = (card: GenUICard) => {
    if (selectedCard?.id === card.id) {
        setSelectedCard(null);
        setActiveModifiers([]);
    } else {
        setSelectedCard(card);
        setActiveModifiers([]);
    }
  };

  const toggleModifier = (mod: string) => {
    setActiveModifiers(prev => 
      prev.includes(mod) ? prev.filter(m => m !== mod) : [...prev, mod]
    );
  };

  const openAddModal = (category: string) => {
    setModalCategory(category);
    setIsModalOpen(true);
    setCustomRequest('');
  };

  const handleAddCustomCards = async () => {
    if (!customRequest.trim() || !modalCategory) return;
    
    setIsGenerating(true);
    try {
      const newCards = await generateExtraCards(business, modalCategory, customRequest);
      
      setSchema(prev => ({
        ...prev,
        sections: prev.sections.map(sec => 
          sec.category === modalCategory 
            ? { ...sec, cards: [...sec.cards, ...newCards] }
            : sec
        )
      }));
      
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      alert("Could not generate cards. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="pb-40 animate-fade-in relative">
      {/* Dynamic Header */}
      <header className="mb-8 p-6 bg-yelp-dark text-white rounded-3xl shadow-lg flex justify-between items-center border-l-8 border-yelp-orange">
        <div>
          <h2 className="text-3xl font-black tracking-tight">{schema.placeName}</h2>
          <div className="flex items-center mt-2">
             <span className="flex w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse"></span>
             <p className="text-gray-300 font-bold text-xs uppercase tracking-widest">Active Accessibility Interface</p>
          </div>
        </div>
      </header>

      {/* Modifier Section */}
      {selectedCard && selectedCard.modifiers && selectedCard.modifiers.length > 0 && (
        <div className="sticky top-20 z-30 bg-white/95 backdrop-blur-md p-4 mb-6 rounded-2xl shadow-xl border-2 border-yelp-orange/20 animate-slide-up">
            <h3 className="text-[10px] font-black mb-3 uppercase tracking-[0.2em] text-gray-400 flex items-center gap-3">
              <span className="bg-yelp-orange w-1.5 h-1.5 rounded-full"></span>
              <span>Customize Speech Details</span>
              <span className="flex-1 h-px bg-gray-100"></span>
            </h3>
            <div className="flex flex-wrap gap-3">
                {selectedCard.modifiers.map((mod, idx) => (
                    <button
                        key={idx}
                        onClick={() => toggleModifier(mod)}
                        className={`
                            px-5 py-3 rounded-xl text-sm font-black transition-all border-2
                            ${activeModifiers.includes(mod) 
                                ? 'bg-black text-white border-black shadow-lg scale-105' 
                                : 'bg-white text-gray-700 border-gray-100 hover:border-yelp-orange hover:bg-yelp-orange/5'
                            }
                        `}
                    >
                        {activeModifiers.includes(mod) ? '✓ ' : '+ '}{mod}
                    </button>
                ))}
            </div>
        </div>
      )}

      {/* SECTIONS RENDERER */}
      <div className="space-y-16">
        {schema.sections.map((section: GenUISection, sIdx) => (
          <section key={sIdx} className="animate-fade-in" style={{ animationDelay: `${sIdx * 100}ms` }}>
            <div className="flex items-center justify-between mb-6 px-2">
               <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-2xl border border-gray-100">
                      {getSectionIcon(section.category)}
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">{section.title}</h3>
               </div>
            </div>
            
            <div className={`
               grid gap-5
               ${section.category === 'menu' ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}
            `}>
              {section.cards.map((card) => (
                <ActionCard 
                  key={card.id} 
                  card={card} 
                  isSelected={selectedCard?.id === card.id}
                  onSelect={handleCardSelect}
                />
              ))}
              
              {/* ADD BUTTON - Standardized with ActionCard aspects */}
              <button 
                onClick={() => openAddModal(section.category)}
                className={`
                  flex flex-col items-center justify-center rounded-2xl border-4 border-dashed border-gray-100 p-6 bg-gray-50/30 hover:bg-white hover:border-yelp-orange hover:text-yelp-orange transition-all group
                  ${section.category === 'menu' ? 'aspect-[4/5]' : 'aspect-video md:aspect-square lg:aspect-video'}
                `}
              >
                <div className="w-14 h-14 rounded-full bg-white shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-yelp-orange group-hover:text-white transition-all duration-300">
                   <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                </div>
                <span className="font-black text-xs uppercase tracking-[0.15em] opacity-40 group-hover:opacity-100">New {section.category} Need</span>
              </button>
            </div>
          </section>
        ))}
      </div>

      {/* Communication Output */}
      <CommunicationStrip 
        selectedCard={selectedCard} 
        modifiers={activeModifiers} 
        onClear={() => {
            setSelectedCard(null);
            setActiveModifiers([]);
        }}
      />

      {/* CUSTOM REQUEST MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
           <div 
             className="absolute inset-0 bg-black/80 backdrop-blur-md"
             onClick={() => !isGenerating && setIsModalOpen(false)}
           ></div>
           <div className="relative bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up border-8 border-gray-50">
              <div className="p-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-yelp-orange rounded-2xl flex items-center justify-center text-2xl">✨</div>
                  <h3 className="text-3xl font-black tracking-tight">Custom Request</h3>
                </div>
                <p className="text-gray-500 mb-8 font-bold leading-relaxed">
                   Type what you need to say. Gemini will create specific cards for the <span className="text-black underline decoration-yelp-orange decoration-4">{modalCategory}</span> category.
                </p>
                
                <textarea
                  value={customRequest}
                  onChange={(e) => setCustomRequest(e.target.value)}
                  placeholder="e.g. 'I need to see a photo of the dish' or 'Is it too loud in here?'"
                  className="w-full h-40 p-6 text-xl rounded-3xl bg-gray-100 border-4 border-transparent focus:border-yelp-orange focus:bg-white focus:outline-none transition-all resize-none font-medium placeholder:text-gray-300"
                  autoFocus
                />
              </div>

              <div className="p-6 bg-gray-50 flex gap-4">
                <button 
                  disabled={isGenerating}
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-5 font-black text-gray-400 hover:text-black transition-colors uppercase tracking-widest text-sm"
                >
                  Cancel
                </button>
                <button 
                  disabled={isGenerating || !customRequest.trim()}
                  onClick={handleAddCustomCards}
                  className={`flex-[2] py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 shadow-xl transition-all
                    ${isGenerating || !customRequest.trim() 
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                      : 'bg-yelp-orange text-black hover:scale-[1.02] active:scale-95'
                    }
                  `}
                >
                  {isGenerating ? (
                    <>
                       <div className="w-6 h-6 border-4 border-black/20 border-t-black rounded-full animate-spin"></div>
                       <span className="tracking-tight">CREATING...</span>
                    </>
                  ) : (
                    <>
                      <span>ADD CARDS</span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                    </>
                  )}
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

// Helper for section icons
const getSectionIcon = (category: string) => {
    switch(category) {
        case 'menu': return "🍱";
        case 'service': return "🛎️";
        case 'logistics': return "🗺️";
        case 'issues': return "🆘";
        case 'payment': return "💳";
        default: return "✨";
    }
}

export default SmartRenderer;
