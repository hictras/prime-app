export const LEBANON_LOCATIONS: Record<string, string[]> = {
  Beirut: ['Beirut'],
  'Mount Lebanon': ['Baabda', 'Metn', 'Keserwan', 'Jbeil', 'Chouf', 'Aley'],
  'North Lebanon': ['Tripoli', 'Zgharta', 'Bsharri', 'Koura', 'Batroun', 'Minieh-Danniyeh'],
  Akkar: ['Akkar'],
  Beqaa: ['Zahle', 'West Beqaa', 'Rashaya'],
  'Baalbek-Hermel': ['Baalbek', 'Hermel'],
  'South Lebanon': ['Sidon (Saida)', 'Tyre (Sour)', 'Jezzine'],
  Nabatieh: ['Nabatieh', 'Bint Jbeil', 'Marjeyoun', 'Hasbaya'],
};

export const LISTING_TYPES = [
  'For Sale',
  'For Rent',
  'Share / Co-Ownership',
  'Lease-to-Own',
] as const;

export const RENT_PERIODS = [
  'Per Month',
  'Per Year',
  'Per Week',
  'Per Day',
] as const;

export const PROPERTY_CATEGORIES = [
  'Apartment',
  'Villa',
  'Townhouse / Duplex',
  'Chalet',
  'Store / Retail Shop',
  'Office',
  'Warehouse',
  'Building',
  'Land / Plot',
] as const;

export const AVAILABILITY_STATUSES = [
  'Available',
  'Sold',
  'Rented',
  'Reserved',
] as const;

export const FLOOR_OPTIONS = [
  'Basement / Ground -1',
  'Ground Floor (GF)',
  '1st Floor',
  '2nd Floor',
  '3rd Floor',
  '4th Floor',
  '5th Floor',
  '6th Floor',
  '7th Floor',
  '8th Floor',
  '9th Floor',
  '10th+ Floor',
  'Penthouse / Duplex',
  'Entire Building',
];

export const PROPERTY_AMENITIES = [
  'Solar Power / Inverter',
  '24/7 Generator (Amperage)',
  'Private Water Well / Tank',
  'Elevator',
  'Underground Parking',
  'Visitor Parking',
  'Central Heating',
  'Split / Central A/C',
  'Balcony / Terrace',
  'Sea View',
  'Mountain View',
  'Garden / Yard',
  'Swimming Pool',
  '24/7 Security / Concierge',
  'CCTV Surveillance',
  'Storage Room (Cave)',
  'Maid Room',
  'Furnished',
  'Title Deed (سند أخضر)',
] as const;