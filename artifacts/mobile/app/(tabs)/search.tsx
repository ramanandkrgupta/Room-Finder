import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ListingCard } from "@/components/ListingCard";
import Colors from "@/constants/colors";
import {
  type Amenity,
  type FilterState,
  type GenderPreference,
  type ListingType,
  useListings,
} from "@/context/ListingsContext";

const TYPES: { label: string; value: ListingType }[] = [
  { label: "Hostel", value: "hostel" },
  { label: "PG", value: "pg" },
  { label: "Room", value: "room" },
  { label: "Flat", value: "flat" },
];

const GENDERS: { label: string; value: GenderPreference }[] = [
  { label: "Any", value: "any" },
  { label: "Boys", value: "male" },
  { label: "Girls", value: "female" },
];

const AMENITIES: { label: string; value: Amenity; icon: string }[] = [
  { label: "WiFi", value: "wifi", icon: "wifi" },
  { label: "AC", value: "ac", icon: "wind" },
  { label: "Meals", value: "meals", icon: "coffee" },
  { label: "Parking", value: "parking", icon: "truck" },
  { label: "Gym", value: "gym", icon: "activity" },
  { label: "Laundry", value: "laundry", icon: "droplet" },
  { label: "Security", value: "security", icon: "shield" },
  { label: "CCTV", value: "cctv", icon: "camera" },
  { label: "Lift", value: "lift", icon: "arrow-up" },
  { label: "Furnished", value: "furnished", icon: "home" },
];

const PRICE_RANGES = [
  { label: "Under ₹5K", min: null, max: 5000 },
  { label: "₹5K–₹8K", min: 5000, max: 8000 },
  { label: "₹8K–₹12K", min: 8000, max: 12000 },
  { label: "Above ₹12K", min: 12000, max: null },
];

const DEFAULT_FILTERS: FilterState = {
  type: null,
  gender: null,
  minPrice: null,
  maxPrice: null,
  furnished: null,
  amenities: [],
};

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { getFilteredListings } = useListings();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const results = getFilteredListings(filters, query);

  const activeFilterCount = [
    filters.type,
    filters.gender,
    filters.minPrice !== null || filters.maxPrice !== null ? "price" : null,
    filters.furnished !== null ? "furnished" : null,
    ...filters.amenities,
  ].filter(Boolean).length;

  const toggleAmenity = (a: Amenity) => {
    setFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter((x) => x !== a)
        : [...prev.amenities, a],
    }));
  };

  const setPriceRange = (min: number | null, max: number | null) => {
    setFilters((prev) => {
      if (prev.minPrice === min && prev.maxPrice === max) {
        return { ...prev, minPrice: null, maxPrice: null };
      }
      return { ...prev, minPrice: min, maxPrice: max };
    });
  };

  const resetFilters = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      {/* Search bar */}
      <View style={styles.searchHeader}>
        <View style={styles.searchBar}>
          <Feather name="search" size={18} color={Colors.light.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search listings..."
            placeholderTextColor={Colors.light.textTertiary}
            value={query}
            onChangeText={setQuery}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")}>
              <Feather name="x" size={16} color={Colors.light.textSecondary} />
            </Pressable>
          )}
        </View>
        <Pressable
          style={[styles.filterBtn, activeFilterCount > 0 && styles.filterBtnActive]}
          onPress={() => {
            Haptics.selectionAsync();
            setShowFilters(true);
          }}
        >
          <Feather
            name="sliders"
            size={18}
            color={activeFilterCount > 0 ? "#fff" : Colors.light.text}
          />
          {activeFilterCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Active filters chips */}
      {activeFilterCount > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.activeFilters}
        >
          {filters.type && (
            <Pressable
              style={styles.activeChip}
              onPress={() => setFilters((p) => ({ ...p, type: null }))}
            >
              <Text style={styles.activeChipText}>{filters.type}</Text>
              <Feather name="x" size={12} color={Colors.light.primary} />
            </Pressable>
          )}
          {filters.gender && (
            <Pressable
              style={styles.activeChip}
              onPress={() => setFilters((p) => ({ ...p, gender: null }))}
            >
              <Text style={styles.activeChipText}>{filters.gender}</Text>
              <Feather name="x" size={12} color={Colors.light.primary} />
            </Pressable>
          )}
          {(filters.minPrice !== null || filters.maxPrice !== null) && (
            <Pressable
              style={styles.activeChip}
              onPress={() => setFilters((p) => ({ ...p, minPrice: null, maxPrice: null }))}
            >
              <Text style={styles.activeChipText}>
                {filters.minPrice !== null ? `₹${filters.minPrice / 1000}K` : ""}
                {filters.minPrice !== null && filters.maxPrice !== null ? "–" : ""}
                {filters.maxPrice !== null ? `₹${filters.maxPrice / 1000}K` : ""}
              </Text>
              <Feather name="x" size={12} color={Colors.light.primary} />
            </Pressable>
          )}
          {filters.amenities.map((a) => (
            <Pressable
              key={a}
              style={styles.activeChip}
              onPress={() => toggleAmenity(a)}
            >
              <Text style={styles.activeChipText}>{a}</Text>
              <Feather name="x" size={12} color={Colors.light.primary} />
            </Pressable>
          ))}
          <Pressable style={styles.clearAllChip} onPress={resetFilters}>
            <Text style={styles.clearAllText}>Clear all</Text>
          </Pressable>
        </ScrollView>
      )}

      {/* Results */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsText}>
          {results.length} {results.length === 1 ? "listing" : "listings"} found
        </Text>
      </View>

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.resultsList}
      >
        {results.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="search" size={48} color={Colors.light.textTertiary} />
            <Text style={styles.emptyTitle}>No results found</Text>
            <Text style={styles.emptyText}>
              Try different keywords or adjust your filters
            </Text>
            {activeFilterCount > 0 && (
              <Pressable style={styles.clearBtn} onPress={resetFilters}>
                <Text style={styles.clearBtnText}>Clear Filters</Text>
              </Pressable>
            )}
          </View>
        ) : (
          results.map((l) => <ListingCard key={l.id} listing={l} />)
        )}
        <View style={{ height: Platform.OS === "web" ? 100 : 100 }} />
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <Pressable onPress={() => setShowFilters(false)}>
              <Feather name="x" size={24} color={Colors.light.text} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            {/* Type */}
            <Text style={styles.filterLabel}>Property Type</Text>
            <View style={styles.filterRow}>
              {TYPES.map((t) => (
                <Pressable
                  key={t.value}
                  style={[
                    styles.filterChip,
                    filters.type === t.value && styles.filterChipActive,
                  ]}
                  onPress={() =>
                    setFilters((p) => ({
                      ...p,
                      type: p.type === t.value ? null : t.value,
                    }))
                  }
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filters.type === t.value && styles.filterChipTextActive,
                    ]}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Gender */}
            <Text style={styles.filterLabel}>Gender Preference</Text>
            <View style={styles.filterRow}>
              {GENDERS.map((g) => (
                <Pressable
                  key={g.value}
                  style={[
                    styles.filterChip,
                    filters.gender === g.value && styles.filterChipActive,
                  ]}
                  onPress={() =>
                    setFilters((p) => ({
                      ...p,
                      gender: p.gender === g.value ? null : g.value,
                    }))
                  }
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filters.gender === g.value && styles.filterChipTextActive,
                    ]}
                  >
                    {g.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Price */}
            <Text style={styles.filterLabel}>Budget Range</Text>
            <View style={styles.filterRow}>
              {PRICE_RANGES.map((pr) => {
                const active =
                  filters.minPrice === pr.min && filters.maxPrice === pr.max;
                return (
                  <Pressable
                    key={pr.label}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                    onPress={() => setPriceRange(pr.min, pr.max)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      {pr.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Furnished */}
            <Text style={styles.filterLabel}>Furnishing</Text>
            <View style={styles.filterRow}>
              {[
                { label: "Furnished", value: true },
                { label: "Unfurnished", value: false },
              ].map((f) => (
                <Pressable
                  key={String(f.value)}
                  style={[
                    styles.filterChip,
                    filters.furnished === f.value && styles.filterChipActive,
                  ]}
                  onPress={() =>
                    setFilters((p) => ({
                      ...p,
                      furnished: p.furnished === f.value ? null : f.value,
                    }))
                  }
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filters.furnished === f.value && styles.filterChipTextActive,
                    ]}
                  >
                    {f.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Amenities */}
            <Text style={styles.filterLabel}>Amenities</Text>
            <View style={styles.filterRow}>
              {AMENITIES.map((a) => {
                const active = filters.amenities.includes(a.value);
                return (
                  <Pressable
                    key={a.value}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                    onPress={() => toggleAmenity(a.value)}
                  >
                    <Feather
                      name={a.icon as any}
                      size={12}
                      color={active ? "#fff" : Colors.light.textSecondary}
                    />
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      {a.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={{ height: 20 }} />
          </ScrollView>

          <View style={styles.modalFooter}>
            <Pressable style={styles.resetBtn} onPress={resetFilters}>
              <Text style={styles.resetBtnText}>Reset</Text>
            </Pressable>
            <Pressable
              style={styles.applyBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setShowFilters(false);
              }}
            >
              <Text style={styles.applyBtnText}>
                Show {results.length} Results
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  searchHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.light.text,
  },
  filterBtn: {
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
    position: "relative",
  },
  filterBtnActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  filterBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: Colors.light.secondary,
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  filterBadgeText: {
    color: "#fff",
    fontSize: 9,
    fontFamily: "Inter_700Bold",
  },
  activeFilters: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 8,
  },
  activeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.light.primaryLight,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.light.primary + "40",
  },
  activeChipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.light.primary,
    textTransform: "capitalize",
  },
  clearAllChip: {
    backgroundColor: "#FEE2E2",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  clearAllText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.light.error,
  },
  resultsHeader: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  resultsText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  resultsList: {
    paddingHorizontal: 20,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 80,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  clearBtn: {
    marginTop: 8,
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  clearBtnText: {
    color: Colors.light.primary,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
  },
  modalContent: {
    padding: 20,
  },
  filterLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
    marginTop: 20,
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.surface,
  },
  filterChipActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  filterChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.text,
  },
  filterChipTextActive: {
    color: "#fff",
  },
  modalFooter: {
    flexDirection: "row",
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  resetBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: Colors.light.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  resetBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  applyBtn: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: Colors.light.primary,
  },
  applyBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
