import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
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
import { type ListingType, useListings } from "@/context/ListingsContext";

const TYPES: { label: string; value: ListingType | null; icon: string }[] = [
  { label: "All", value: null, icon: "grid" },
  { label: "Hostel", value: "hostel", icon: "home" },
  { label: "PG", value: "pg", icon: "users" },
  { label: "Room", value: "room", icon: "square" },
  { label: "Flat", value: "flat", icon: "layers" },
];

const TYPE_COLORS: Record<string, string> = {
  hostel: Colors.light.hostel,
  pg: Colors.light.pg,
  room: Colors.light.room,
  flat: Colors.light.flat,
};

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const { listings, loading } = useListings();
  const [selectedType, setSelectedType] = useState<ListingType | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const filtered = listings.filter((l) => {
    if (selectedType && l.type !== selectedType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (
        !l.title.toLowerCase().includes(q) &&
        !l.address.toLowerCase().includes(q)
      )
        return false;
    }
    return true;
  });

  const featured = listings.slice(0, 3);
  const recent = filtered;

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: topInset + 20 }]}>
        <Text style={styles.loadingText}>Loading listings...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <View>
          <Text style={styles.greeting}>Find your</Text>
          <Text style={styles.headline}>
            Perfect Stay{" "}
            <Text style={{ color: Colors.light.primary }}>Near Campus</Text>
          </Text>
        </View>
        <Pressable style={styles.notifBtn}>
          <Feather name="bell" size={22} color={Colors.light.text} />
        </Pressable>
      </View>

      {/* Search bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Feather name="search" size={18} color={Colors.light.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or address..."
            placeholderTextColor={Colors.light.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")}>
              <Feather name="x" size={16} color={Colors.light.textSecondary} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Type filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.typeFilters}
        style={styles.typeFiltersScroll}
      >
        {TYPES.map((t) => {
          const active = selectedType === t.value;
          const color = t.value ? TYPE_COLORS[t.value] : Colors.light.primary;
          return (
            <Pressable
              key={t.label}
              style={[
                styles.typeChip,
                active && { backgroundColor: color, borderColor: color },
              ]}
              onPress={() => setSelectedType(t.value)}
            >
              <Feather
                name={t.icon as any}
                size={14}
                color={active ? "#fff" : color}
              />
              <Text
                style={[
                  styles.typeChipText,
                  active && { color: "#fff" },
                  !active && { color },
                ]}
              >
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Featured */}
      {!searchQuery && !selectedType && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Listings</Text>
            <Pressable onPress={() => router.push("/search")}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featuredList}
          >
            {featured.map((listing) => (
              <ListingCard key={listing.id} listing={listing} compact />
            ))}
          </ScrollView>
        </>
      )}

      {/* All / Filtered */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {selectedType
            ? `${selectedType.charAt(0).toUpperCase()}${selectedType.slice(1)}s`
            : searchQuery
            ? "Search Results"
            : "All Listings"}
          {" "}
          <Text style={styles.countText}>({recent.length})</Text>
        </Text>
      </View>

      {recent.length === 0 ? (
        <View style={styles.emptyState}>
          <Feather name="search" size={40} color={Colors.light.textTertiary} />
          <Text style={styles.emptyTitle}>No listings found</Text>
          <Text style={styles.emptyText}>
            Try adjusting your filters or search
          </Text>
        </View>
      ) : (
        <View style={styles.listingsContainer}>
          {recent.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </View>
      )}

      <View style={{ height: Platform.OS === "web" ? 100 : 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.light.background,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    fontFamily: "Inter_400Regular",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  headline: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
    lineHeight: 32,
  },
  notifBtn: {
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchBar: {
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
  typeFiltersScroll: {
    marginBottom: 8,
  },
  typeFilters: {
    paddingHorizontal: 20,
    gap: 8,
  },
  typeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.surface,
  },
  typeChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
  },
  countText: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  seeAll: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.light.primary,
  },
  featuredList: {
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  listingsContainer: {
    paddingHorizontal: 20,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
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
});
