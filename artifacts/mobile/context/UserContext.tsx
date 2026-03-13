import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  college: string;
  isProvider: boolean;
}

interface UserContextType {
  user: UserProfile | null;
  loading: boolean;
  updateUser: (profile: Partial<UserProfile>) => void;
  setIsProvider: (val: boolean) => void;
}

const UserContext = createContext<UserContextType | null>(null);

const DEFAULT_USER: UserProfile = {
  name: "Student User",
  phone: "9876543210",
  email: "student@college.edu",
  college: "My College",
  isProvider: false,
};

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem("userProfile");
        if (stored) {
          setUser(JSON.parse(stored));
        } else {
          setUser(DEFAULT_USER);
          await AsyncStorage.setItem("userProfile", JSON.stringify(DEFAULT_USER));
        }
      } catch {
        setUser(DEFAULT_USER);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const updateUser = useCallback(
    async (profile: Partial<UserProfile>) => {
      const updated = { ...(user || DEFAULT_USER), ...profile };
      setUser(updated);
      await AsyncStorage.setItem("userProfile", JSON.stringify(updated));
    },
    [user]
  );

  const setIsProvider = useCallback(
    async (val: boolean) => {
      updateUser({ isProvider: val });
    },
    [updateUser]
  );

  return (
    <UserContext.Provider value={{ user, loading, updateUser, setIsProvider }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
