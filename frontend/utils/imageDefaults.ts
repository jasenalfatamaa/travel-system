export const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80';

export const getDestinationImage = (query: string): string => {
  const q = query.toLowerCase();
  
  const mapping: Record<string, string> = {
    // Bali -> Beach (Specific Request)
    'bali': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80', 
    'ubud': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
    'nusa penida': 'https://images.unsplash.com/photo-1598887142487-3c811d0877a9?auto=format&fit=crop&w=800&q=80',
    
    // Labuan Bajo & Komodo -> Island
    'labuan bajo': 'https://images.unsplash.com/photo-1596423736746-b63690d5543b?auto=format&fit=crop&w=800&q=80',
    'komodo': 'https://images.unsplash.com/photo-1596423736746-b63690d5543b?auto=format&fit=crop&w=800&q=80',
    
    // Eastern Indonesia
    'raja ampat': 'https://images.unsplash.com/photo-1516690561799-46d8f74f9dab?auto=format&fit=crop&w=800&q=80',
    'sumba': 'https://images.unsplash.com/photo-1571286427827-775677864459?auto=format&fit=crop&w=800&q=80',
    'maluku': 'https://images.unsplash.com/photo-1596401490224-65d70f925244?auto=format&fit=crop&w=800&q=80',
    'manado': 'https://images.unsplash.com/photo-1565525540324-4c4058d88698?auto=format&fit=crop&w=800&q=80',
    'wakatobi': 'https://images.unsplash.com/photo-1591016834784-06927d62058e?auto=format&fit=crop&w=800&q=80',
    'toraja': 'https://images.unsplash.com/photo-1598616149925-50284485590a?auto=format&fit=crop&w=800&q=80',
    
    // Java Mountains & Nature
    'bromo': 'https://images.unsplash.com/photo-1588668214407-6ea4a6d8dd23?auto=format&fit=crop&w=800&q=80',
    'malang': 'https://images.unsplash.com/photo-1588668214407-6ea4a6d8dd23?auto=format&fit=crop&w=800&q=80',
    'semeru': 'https://images.unsplash.com/photo-1588668214407-6ea4a6d8dd23?auto=format&fit=crop&w=800&q=80',
    'banyuwangi': 'https://images.unsplash.com/photo-1510662145379-13537db782dc?auto=format&fit=crop&w=800&q=80',
    'bandung': 'https://images.unsplash.com/photo-1634123561655-6b3a985e1371?auto=format&fit=crop&w=800&q=80',
    'yogyakarta': 'https://images.unsplash.com/photo-1584810359583-96fc3448beaa?auto=format&fit=crop&w=800&q=80',
    'jogja': 'https://images.unsplash.com/photo-1584810359583-96fc3448beaa?auto=format&fit=crop&w=800&q=80',
    'karimunjawa': 'https://images.unsplash.com/photo-1603517726588-444743eb3793?auto=format&fit=crop&w=800&q=80',

    // Sumatra & Others
    'lombok': 'https://images.unsplash.com/photo-1573790387438-4da905039392?auto=format&fit=crop&w=800&q=80',
    'mandalika': 'https://images.unsplash.com/photo-1573790387438-4da905039392?auto=format&fit=crop&w=800&q=80',
    'jakarta': 'https://images.unsplash.com/photo-1572379371978-984240742187?auto=format&fit=crop&w=800&q=80',
    'medan': 'https://images.unsplash.com/photo-1547990193-47e2a967523f?auto=format&fit=crop&w=800&q=80',
    'toba': 'https://images.unsplash.com/photo-1547990193-47e2a967523f?auto=format&fit=crop&w=800&q=80',
    'belitung': 'https://images.unsplash.com/photo-1562083431-7b563507c34b?auto=format&fit=crop&w=800&q=80',
    'padang': 'https://images.unsplash.com/photo-1628488321568-71e9a26372bc?auto=format&fit=crop&w=800&q=80',
    'palembang': 'https://images.unsplash.com/photo-1597843702157-58472d2be411?auto=format&fit=crop&w=800&q=80',
    'derawan': 'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=800&q=80',
  };

  for (const key in mapping) {
    if (q.includes(key)) {
      return mapping[key];
    }
  }

  // Keywords Fallbacks (Smart Guessing)
  if (q.includes('beach') || q.includes('island') || q.includes('pulau') || q.includes('pantai')) {
      return 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';
  }
  if (q.includes('mountain') || q.includes('gunung')) {
      return 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80';
  }
  if (q.includes('city') || q.includes('kota')) {
      return 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=800&q=80';
  }

  return FALLBACK_IMAGE;
};