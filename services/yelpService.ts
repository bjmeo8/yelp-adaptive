
import { YelpBusiness } from '../types';
import { MOCK_YELP_DATA, YELP_API_KEY, YELP_PROXY_URL } from '../constants';

/**
 * Searches for businesses using the Real Yelp AI API.
 * Returns an array of recommendations.
 */
export const searchYelpBusinesses = async (query: string): Promise<YelpBusiness[]> => {
  console.log(`[Yelp API] Requesting: "${query}"`);

  const endpoint = "https://api.yelp.com/ai/chat/v2";
  const url = `${YELP_PROXY_URL}${encodeURIComponent(endpoint)}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${YELP_API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        query: query,
        user_context: {
          locale: "en_US",
          latitude: 37.7749, 
          longitude: -122.4194
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Yelp API Error] Status: ${response.status}`, errorText);
      throw new Error(`Yelp API Failed: ${response.statusText}`);
    }

    const data = await response.json();
    const businesses = data.entities?.[0]?.businesses;

    if (!businesses || businesses.length === 0) {
      throw new Error("No businesses found");
    }

    return businesses.map((biz: any) => {
      let imageUrl = biz.image_url;
      if (!imageUrl && biz.contextual_info?.photos?.length > 0) {
          imageUrl = biz.contextual_info.photos[0].original_url;
      }
      if (!imageUrl) {
          imageUrl = "https://s3-media0.fl.yelpcdn.com/bphoto/K221X3ZJ77cM2hP2Z27G8g/l.jpg";
      }

      const attrs = biz.attributes || {};
      const amenities = {
          wifi: attrs.WiFi === 'free' || attrs.WiFi === 'paid',
          restroom_type: attrs.GenderNeutralRestrooms ? 'gender_neutral' : 'standard',
          payment_types: attrs.BusinessAcceptsCreditCards ? ['credit_card'] : []
      };

      const reviewHighlights = [];
      if (biz.contextual_info?.review_snippet) reviewHighlights.push(biz.contextual_info.review_snippet);
      if (biz.biz_summary?.summary) reviewHighlights.push(biz.biz_summary.summary);

      return {
          id: biz.id,
          name: biz.name,
          image_url: imageUrl,
          rating: biz.rating,
          price: biz.price || "$$",
          categories: biz.categories || [],
          review_count: biz.review_count,
          location: biz.location,
          amenities: amenities,
          review_highlights: reviewHighlights
      };
    });

  } catch (error) {
    console.warn("Yelp API Request Failed, using fallback recommendations:", error);
    
    // Return a list of context-aware mocks
    const lowerQ = query.toLowerCase();
    const results: YelpBusiness[] = [
      { ...MOCK_YELP_DATA },
      { 
        ...MOCK_YELP_DATA, 
        id: "alternative-1", 
        name: "Super Duper Burgers", 
        image_url: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&auto=format&fit=crop&q=60",
        rating: 4.2 
      },
      { 
        ...MOCK_YELP_DATA, 
        id: "alternative-2", 
        name: "In-N-Out Burger", 
        image_url: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=800&auto=format&fit=crop&q=60",
        rating: 4.8 
      }
    ];

    if (lowerQ.includes('pizza')) {
      return results.map(r => ({ ...r, name: r.name.replace('Burger', 'Pizza') }));
    }

    return results;
  }
};
