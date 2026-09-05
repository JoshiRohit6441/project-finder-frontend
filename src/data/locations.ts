export type StateCities = { name: string; cities: string[] };

export const LOCATIONS: Record<string, StateCities[]> = {
  IN: [
    { name: "Maharashtra", cities: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Aurangabad"] },
    { name: "Karnataka", cities: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi"] },
    { name: "Delhi", cities: ["New Delhi", "Dwarka", "Rohini", "Saket"] },
    { name: "Telangana", cities: ["Hyderabad", "Warangal", "Secunderabad"] },
    { name: "Tamil Nadu", cities: ["Chennai", "Coimbatore", "Madurai", "Salem"] },
    { name: "Gujarat", cities: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"] },
    { name: "Rajasthan", cities: ["Jaipur", "Udaipur", "Jodhpur", "Kota"] },
    { name: "Uttar Pradesh", cities: ["Lucknow", "Noida", "Kanpur", "Varanasi", "Ghaziabad"] },
    { name: "West Bengal", cities: ["Kolkata", "Howrah", "Siliguri"] },
    { name: "Kerala", cities: ["Kochi", "Thiruvananthapuram", "Kozhikode"] },
    { name: "Punjab", cities: ["Chandigarh", "Ludhiana", "Amritsar"] },
    { name: "Haryana", cities: ["Gurugram", "Faridabad", "Panipat"] },
    { name: "Madhya Pradesh", cities: ["Indore", "Bhopal", "Gwalior"] },
    { name: "Andhra Pradesh", cities: ["Visakhapatnam", "Vijayawada", "Tirupati"] },
    { name: "Goa", cities: ["Panaji", "Margao", "Mapusa"] },
  ],
  US: [
    { name: "California", cities: ["Los Angeles", "San Francisco", "San Diego", "San Jose", "Sacramento"] },
    { name: "New York", cities: ["New York", "Brooklyn", "Buffalo", "Albany"] },
    { name: "Texas", cities: ["Houston", "Austin", "Dallas", "San Antonio"] },
    { name: "Florida", cities: ["Miami", "Orlando", "Tampa", "Jacksonville"] },
    { name: "Illinois", cities: ["Chicago", "Naperville", "Aurora"] },
    { name: "Washington", cities: ["Seattle", "Bellevue", "Tacoma"] },
    { name: "Massachusetts", cities: ["Boston", "Cambridge", "Worcester"] },
    { name: "Georgia", cities: ["Atlanta", "Savannah", "Augusta"] },
    { name: "Colorado", cities: ["Denver", "Boulder", "Colorado Springs"] },
    { name: "Arizona", cities: ["Phoenix", "Scottsdale", "Tucson"] },
    { name: "Pennsylvania", cities: ["Philadelphia", "Pittsburgh"] },
    { name: "Ohio", cities: ["Columbus", "Cleveland", "Cincinnati"] },
  ],
  GB: [
    { name: "England", cities: ["London", "Manchester", "Birmingham", "Leeds", "Liverpool", "Bristol"] },
    { name: "Scotland", cities: ["Edinburgh", "Glasgow", "Aberdeen"] },
    { name: "Wales", cities: ["Cardiff", "Swansea"] },
    { name: "Northern Ireland", cities: ["Belfast"] },
  ],
  CA: [
    { name: "Ontario", cities: ["Toronto", "Ottawa", "Mississauga", "Hamilton"] },
    { name: "British Columbia", cities: ["Vancouver", "Victoria", "Burnaby"] },
    { name: "Quebec", cities: ["Montreal", "Quebec City"] },
    { name: "Alberta", cities: ["Calgary", "Edmonton"] },
  ],
  AU: [
    { name: "New South Wales", cities: ["Sydney", "Newcastle", "Wollongong"] },
    { name: "Victoria", cities: ["Melbourne", "Geelong"] },
    { name: "Queensland", cities: ["Brisbane", "Gold Coast", "Cairns"] },
    { name: "Western Australia", cities: ["Perth", "Fremantle"] },
    { name: "South Australia", cities: ["Adelaide"] },
  ],
  AE: [
    { name: "Dubai", cities: ["Dubai", "Jumeirah", "Deira"] },
    { name: "Abu Dhabi", cities: ["Abu Dhabi", "Al Ain"] },
    { name: "Sharjah", cities: ["Sharjah"] },
    { name: "Ajman", cities: ["Ajman"] },
  ],
  DE: [
    { name: "Berlin", cities: ["Berlin"] },
    { name: "Bavaria", cities: ["Munich", "Nuremberg"] },
    { name: "Hamburg", cities: ["Hamburg"] },
    { name: "Hesse", cities: ["Frankfurt", "Wiesbaden"] },
    { name: "North Rhine-Westphalia", cities: ["Cologne", "Düsseldorf", "Dortmund"] },
  ],
  SG: [{ name: "Singapore", cities: ["Singapore", "Orchard", "Marina Bay", "Jurong"] }],
  FR: [
    { name: "Île-de-France", cities: ["Paris", "Versailles"] },
    { name: "Auvergne-Rhône-Alpes", cities: ["Lyon", "Grenoble"] },
    { name: "Provence-Alpes-Côte d'Azur", cities: ["Marseille", "Nice"] },
  ],
  NL: [
    { name: "North Holland", cities: ["Amsterdam", "Haarlem"] },
    { name: "South Holland", cities: ["Rotterdam", "The Hague"] },
    { name: "Utrecht", cities: ["Utrecht"] },
  ],
};

export function statesFor(countryCode: string) {
  return LOCATIONS[countryCode] || [];
}

export function citiesFor(countryCode: string, stateName: string) {
  return statesFor(countryCode).find((item) => item.name === stateName)?.cities || [];
}

export function locationQuery(state?: string, city?: string) {
  return [city, state].map((item) => String(item || "").trim()).filter(Boolean).join(", ");
}
