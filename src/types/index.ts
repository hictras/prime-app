export type Role = 'admin' | 'broker' | 'user';

export type ListingType =
  | 'For Sale'
  | 'For Rent'
  | 'Share / Co-Ownership'
  | 'Lease-to-Own';

export type RentPeriod = '' | 'Per Month' | 'Per Year' | 'Per Week' | 'Per Day';

export type AvailabilityStatus = 'Available' | 'Sold' | 'Rented' | 'Reserved';

export type PropertyCategory =
  | 'Apartment'
  | 'Villa'
  | 'Townhouse / Duplex'
  | 'Chalet'
  | 'Store / Retail Shop'
  | 'Office'
  | 'Warehouse'
  | 'Building'
  | 'Land / Plot';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  favorites: string[];
}

export interface PropertyImage {
  url: string;
  key: string;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  listing_type: ListingType;
  rent_period?: RentPeriod | string;
  broker_commission?: number;
  availability: AvailabilityStatus;
  muhafaza: string;
  district: string;
  city: string;
  street: string;
  plot_number: string;
  floor: string;
  latitude?: number | null;
  longitude?: number | null;
  amenities_json?: string;
  category: PropertyCategory | string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  image_url: string;
  image_key?: string;
  images_json?: string;
  image?: string;
  broker_id: string;
  broker_name: string;
  status: 'Approved' | 'Pending';
  created_at?: string;
}