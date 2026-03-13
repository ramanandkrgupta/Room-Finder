import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type ListingType = "hostel" | "pg" | "room" | "flat";
export type GenderPreference = "male" | "female" | "any";
export type Amenity =
  | "wifi"
  | "ac"
  | "gym"
  | "parking"
  | "laundry"
  | "meals"
  | "water"
  | "electricity"
  | "security"
  | "cctv"
  | "lift"
  | "furnished";

export interface Listing {
  id: string;
  title: string;
  type: ListingType;
  description: string;
  price: number;
  genderPreference: GenderPreference;
  furnished: boolean;
  address: string;
  distanceFromCollege: string;
  amenities: Amenity[];
  images: string[];
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface FilterState {
  type: ListingType | null;
  gender: GenderPreference | null;
  minPrice: number | null;
  maxPrice: number | null;
  furnished: boolean | null;
  amenities: Amenity[];
}

interface ListingsContextType {
  listings: Listing[];
  savedIds: string[];
  loading: boolean;
  addListing: (listing: Omit<Listing, "id" | "createdAt" | "updatedAt">) => void;
  updateListing: (id: string, updates: Partial<Listing>) => void;
  deleteListing: (id: string) => void;
  toggleSaved: (id: string) => void;
  isSaved: (id: string) => boolean;
  getListingById: (id: string) => Listing | undefined;
  getFilteredListings: (filters: FilterState, query: string) => Listing[];
  getMyListings: (ownerPhone: string) => Listing[];
}

const ListingsContext = createContext<ListingsContextType | null>(null);

const SEED_LISTINGS: Listing[] = [
  {
    id: "1",
    title: "Sunrise Boys Hostel",
    type: "hostel",
    description:
      "Premium boys hostel with all modern amenities. Located just 500m from the main gate. Clean rooms, hygienic food, and 24/7 security. Ideal for engineering students.",
    price: 7500,
    genderPreference: "male",
    furnished: true,
    address: "12, Near College Gate, Sector 5",
    distanceFromCollege: "500m",
    amenities: ["wifi", "meals", "water", "electricity", "security", "cctv"],
    images: [],
    ownerName: "Ramesh Sharma",
    ownerPhone: "9876543210",
    ownerEmail: "ramesh@gmail.com",
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
  {
    id: "2",
    title: "Green Valley Girls PG",
    type: "pg",
    description:
      "Safe and comfortable paying guest accommodation for girls. Home-cooked meals, strict security, and a warm family environment. Very popular among girls from out of city.",
    price: 9000,
    genderPreference: "female",
    furnished: true,
    address: "34, Green Park Colony",
    distanceFromCollege: "800m",
    amenities: ["wifi", "meals", "water", "electricity", "security", "ac", "laundry"],
    images: [],
    ownerName: "Priya Verma",
    ownerPhone: "9876543211",
    ownerEmail: "priya@gmail.com",
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: "3",
    title: "Studio Room – College Road",
    type: "room",
    description:
      "Independent furnished studio room with attached bathroom. Private entry. Perfect for students who want privacy. Electricity and water bill included.",
    price: 6000,
    genderPreference: "any",
    furnished: true,
    address: "College Road, Near Bus Stop",
    distanceFromCollege: "300m",
    amenities: ["wifi", "water", "electricity", "ac"],
    images: [],
    ownerName: "Suresh Patel",
    ownerPhone: "9876543212",
    ownerEmail: "suresh@gmail.com",
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: "4",
    title: "2BHK Flat – Student Friendly",
    type: "flat",
    description:
      "Spacious 2BHK fully furnished flat available for students. Can accommodate 3-4 people. Share the rent and save big! Has a large kitchen, balcony, and parking.",
    price: 14000,
    genderPreference: "any",
    furnished: true,
    address: "Apartment Complex, Sector 12",
    distanceFromCollege: "1.2km",
    amenities: ["wifi", "parking", "lift", "security", "ac", "furnished"],
    images: [],
    ownerName: "Vikram Singh",
    ownerPhone: "9876543213",
    ownerEmail: "vikram@gmail.com",
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: "5",
    title: "Budget Boys PG",
    type: "pg",
    description:
      "Affordable PG for boys with basic facilities. Clean rooms with 2-3 sharing. Hygienic mess available. Great for students on a budget.",
    price: 4500,
    genderPreference: "male",
    furnished: false,
    address: "Lane 7, Student Colony",
    distanceFromCollege: "1.5km",
    amenities: ["wifi", "meals", "water", "electricity"],
    images: [],
    ownerName: "Ajay Kumar",
    ownerPhone: "9876543214",
    ownerEmail: "ajay@gmail.com",
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: "6",
    title: "Modern 1BHK Near Campus",
    type: "flat",
    description:
      "Newly built 1BHK flat with modern interiors. Semi-furnished with wardrobes, bed, and modular kitchen. Ideal for a couple or two friends.",
    price: 10000,
    genderPreference: "any",
    furnished: true,
    address: "New Construction, University Road",
    distanceFromCollege: "900m",
    amenities: ["wifi", "parking", "security", "ac", "lift"],
    images: [],
    ownerName: "Neha Gupta",
    ownerPhone: "9876543215",
    ownerEmail: "neha@gmail.com",
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: "7",
    title: "Shri Ram Girls Hostel",
    type: "hostel",
    description:
      "Well-established girls hostel running for 15 years. CCTV surveillance, warden on premises, home-cooked food. Parents trust us! Timings strictly followed.",
    price: 8000,
    genderPreference: "female",
    furnished: true,
    address: "Temple Road, Near College",
    distanceFromCollege: "600m",
    amenities: ["meals", "water", "electricity", "security", "cctv", "laundry"],
    images: [],
    ownerName: "Geeta Devi",
    ownerPhone: "9876543216",
    ownerEmail: "geeta@gmail.com",
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
    id: "8",
    title: "Premium AC Room – Single",
    type: "room",
    description:
      "Single AC room with attached bath. Fully furnished. Separate study table and chair. High-speed WiFi. Ideal for focused students. Building has lift.",
    price: 8500,
    genderPreference: "any",
    furnished: true,
    address: "Patel Nagar, Block C",
    distanceFromCollege: "700m",
    amenities: ["wifi", "ac", "water", "electricity", "lift", "furnished"],
    images: [],
    ownerName: "Mohan Lal",
    ownerPhone: "9876543217",
    ownerEmail: "mohan@gmail.com",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function ListingsProvider({ children }: { children: React.ReactNode }) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [storedListings, storedSaved] = await Promise.all([
          AsyncStorage.getItem("listings"),
          AsyncStorage.getItem("savedIds"),
        ]);
        if (storedListings) {
          setListings(JSON.parse(storedListings));
        } else {
          setListings(SEED_LISTINGS);
          await AsyncStorage.setItem("listings", JSON.stringify(SEED_LISTINGS));
        }
        if (storedSaved) {
          setSavedIds(JSON.parse(storedSaved));
        }
      } catch (e) {
        setListings(SEED_LISTINGS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const saveListings = useCallback(async (updated: Listing[]) => {
    setListings(updated);
    await AsyncStorage.setItem("listings", JSON.stringify(updated));
  }, []);

  const addListing = useCallback(
    (data: Omit<Listing, "id" | "createdAt" | "updatedAt">) => {
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 6);
      const now = new Date().toISOString();
      const newListing: Listing = { ...data, id, createdAt: now, updatedAt: now };
      saveListings([newListing, ...listings]);
    },
    [listings, saveListings]
  );

  const updateListing = useCallback(
    (id: string, updates: Partial<Listing>) => {
      const updated = listings.map((l) =>
        l.id === id ? { ...l, ...updates, updatedAt: new Date().toISOString() } : l
      );
      saveListings(updated);
    },
    [listings, saveListings]
  );

  const deleteListing = useCallback(
    (id: string) => {
      saveListings(listings.filter((l) => l.id !== id));
    },
    [listings, saveListings]
  );

  const toggleSaved = useCallback(
    async (id: string) => {
      const updated = savedIds.includes(id)
        ? savedIds.filter((s) => s !== id)
        : [...savedIds, id];
      setSavedIds(updated);
      await AsyncStorage.setItem("savedIds", JSON.stringify(updated));
    },
    [savedIds]
  );

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  const getListingById = useCallback(
    (id: string) => listings.find((l) => l.id === id),
    [listings]
  );

  const getFilteredListings = useCallback(
    (filters: FilterState, query: string): Listing[] => {
      return listings.filter((l) => {
        if (filters.type && l.type !== filters.type) return false;
        if (filters.gender && filters.gender !== "any" && l.genderPreference !== "any" && l.genderPreference !== filters.gender) return false;
        if (filters.minPrice !== null && l.price < filters.minPrice) return false;
        if (filters.maxPrice !== null && l.price > filters.maxPrice) return false;
        if (filters.furnished !== null && l.furnished !== filters.furnished) return false;
        if (filters.amenities.length > 0) {
          if (!filters.amenities.every((a) => l.amenities.includes(a))) return false;
        }
        if (query.trim()) {
          const q = query.toLowerCase();
          if (
            !l.title.toLowerCase().includes(q) &&
            !l.address.toLowerCase().includes(q) &&
            !l.description.toLowerCase().includes(q)
          )
            return false;
        }
        return true;
      });
    },
    [listings]
  );

  const getMyListings = useCallback(
    (ownerPhone: string) => listings.filter((l) => l.ownerPhone === ownerPhone),
    [listings]
  );

  return (
    <ListingsContext.Provider
      value={{
        listings,
        savedIds,
        loading,
        addListing,
        updateListing,
        deleteListing,
        toggleSaved,
        isSaved,
        getListingById,
        getFilteredListings,
        getMyListings,
      }}
    >
      {children}
    </ListingsContext.Provider>
  );
}

export function useListings() {
  const ctx = useContext(ListingsContext);
  if (!ctx) throw new Error("useListings must be used within ListingsProvider");
  return ctx;
}
