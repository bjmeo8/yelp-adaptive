
import React, { useState } from 'react';
import { SearchState, YelpBusiness, GenUISchema } from './types';
import { searchYelpBusinesses } from './services/yelpService';
import { generateAdaptiveUI } from './services/geminiService';
import SmartRenderer from './components/SmartRenderer';

const App: React.FC = () => {
  const [searchState, setSearchState] = useState<SearchState>({
    query: '',
    status: 'idle'
  });
  
  const [businessData, setBusinessData] = useState<YelpBusiness | null>(null);
  const [genUISchema, setGenUISchema] = useState<GenUISchema | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchState.query.trim()) return;

    setSearchState(prev => ({ ...prev, status: 'searching_yelp' }));
    try {
      const results = await searchYelpBusinesses(searchState.query);
      setSearchState(prev => ({ 
        ...prev, 
        status: 'results_found', 
        results: results 
      }));
    } catch (error) {
      console.error(error);
      setSearchState(prev => ({ ...prev, status: 'error', error: 'Failed to find places.' }));
    }
  };

  const selectBusiness = async (business: YelpBusiness) => {
    setBusinessData(business);
    setSearchState(prev => ({ ...prev, status: 'generating_ui' }));
    
    try {
      const schema = await generateAdaptiveUI(business);
      setGenUISchema(schema);
      setSearchState(prev => ({ ...prev, status: 'ready' }));
    } catch (error) {
      console.error(error);
      setSearchState(prev => ({ ...prev, status: 'error', error: 'Failed to generate interface.' }));
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex text-yellow-400">
        {[...Array(5)].map((_, i) => (
          <span key={i} className={i < Math.floor(rating) ? 'fill-current' : 'text-gray-300'}>
            ★
          </span>
        ))}
        <span className="ml-1 text-gray-500 text-sm">({rating})</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-yelp-orange selection:text-black">
      
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-yelp-red rounded-lg flex items-center justify-center text-white font-bold text-xl">Y</div>
                <h1 className="text-xl font-bold tracking-tight">Yelp<span className="text-yelp-orange">Adaptive</span></h1>
            </div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-widest hidden sm:block">
                For Yelp AI Hackathon
            </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {searchState.status === 'idle' && (
           <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-2xl mx-auto animate-fade-in">
              <div className="mb-8 p-4 bg-blue-50 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
              </div>
              <h2 className="text-4xl font-black mb-4 text-gray-900">Where are we going?</h2>
              <p className="text-xl text-gray-600 mb-8">
                  Describe the place. We'll find recommendations and build a custom communication interface for your choice.
              </p>
              
              <form onSubmit={handleSearch} className="w-full relative group">
                <input
                    type="text"
                    value={searchState.query}
                    onChange={(e) => setSearchState({...searchState, query: e.target.value})}
                    placeholder="e.g. Quiet burger place with good lighting..."
                    className="w-full p-6 pr-32 text-xl rounded-full bg-gray-800 text-white placeholder-gray-400 border-2 border-transparent shadow-xl focus:outline-none focus:border-yelp-orange focus:ring-4 focus:ring-yelp-orange/20 transition-all"
                    autoFocus
                />
                <button 
                    type="submit"
                    className="absolute right-3 top-3 bottom-3 px-8 bg-black text-white rounded-full font-bold hover:bg-yelp-orange hover:text-black transition-colors border border-gray-700"
                >
                    SEARCH
                </button>
              </form>

              <div className="mt-8 flex flex-wrap gap-2 justify-center">
                  <span className="text-sm text-gray-400 font-bold uppercase mr-2 pt-2">Try:</span>
                  {["Quiet burger place", "Sushi bar", "Late night pizza"].map(s => (
                      <button 
                        key={s} 
                        onClick={() => {
                            setSearchState(prev => ({...prev, query: s}));
                        }}
                        className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-sm font-medium hover:border-black transition-colors"
                      >
                          {s}
                      </button>
                  ))}
              </div>
           </div>
        )}

        {searchState.status === 'results_found' && searchState.results && (
          <div className="animate-fade-in">
            <button 
                onClick={() => setSearchState({ query: '', status: 'idle' })}
                className="mb-8 flex items-center text-gray-500 hover:text-black font-medium transition-colors"
            >
                ← Back to Search
            </button>
            <h2 className="text-3xl font-black mb-8">Recommended for you</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchState.results.map((biz) => (
                <button 
                  key={biz.id}
                  onClick={() => selectBusiness(biz)}
                  className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all text-left border border-gray-100 flex flex-col h-full"
                >
                  <div className="h-48 overflow-hidden relative">
                    <img src={biz.image_url} alt={biz.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute bottom-4 right-4 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-white font-bold text-sm">
                      {biz.price}
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold mb-1 group-hover:text-yelp-orange transition-colors">{biz.name}</h3>
                      <div className="mb-2">{renderStars(biz.rating)}</div>
                      <div className="flex flex-wrap gap-1">
                        {biz.categories.map(c => (
                          <span key={c.alias} className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">{c.title}</span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between text-yelp-orange font-bold text-sm">
                      BUILD INTERFACE
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {(searchState.status === 'searching_yelp' || searchState.status === 'generating_ui') && (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
                <div className="relative w-24 h-24 mb-8">
                    <div className="absolute inset-0 border-8 border-gray-100 rounded-full"></div>
                    <div className="absolute inset-0 border-8 border-yelp-orange border-t-transparent rounded-full animate-spin"></div>
                </div>
                <h3 className="text-3xl font-bold mb-2">
                    {searchState.status === 'searching_yelp' ? 'Searching Yelp AI...' : 'Generating Interface...'}
                </h3>
                <p className="text-gray-500 animate-pulse">
                    {searchState.status === 'searching_yelp' 
                        ? 'Finding the best matches for your needs.' 
                        : `Gemini is customizing communication cards for ${businessData?.name}.`}
                </p>
            </div>
        )}

        {searchState.status === 'ready' && genUISchema && businessData && (
            <div>
                <button 
                    onClick={() => {
                        setSearchState(prev => ({ ...prev, status: 'results_found' }));
                        setGenUISchema(null);
                    }}
                    className="mb-6 flex items-center text-gray-500 hover:text-black font-medium transition-colors"
                >
                    ← Back to Results
                </button>
                <SmartRenderer initialSchema={genUISchema} business={businessData} />
            </div>
        )}

        {searchState.status === 'error' && (
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold text-red-600 mb-4">Oops! {searchState.error}</h2>
            <button 
              onClick={() => setSearchState({ query: '', status: 'idle' })}
              className="px-6 py-2 bg-black text-white rounded-full font-bold"
            >
              Try Again
            </button>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;
