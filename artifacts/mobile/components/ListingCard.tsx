import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useCallback } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Colors from "@/constants/colors";
import { type Listing } from "@/context/ListingsContext";
import { useListings } from "@/context/ListingsContext";

interface ListingCardProps {
  listing: Listing;
  compact?: boolean;
}

export const TYPE_LABELS: Record<string, string> = {
  hostel: "Hostel",
  pg: "PG",
  room: "Room",
  flat: "Flat",
};

export const TYPE_COLORS: Record<string, string> = {
  hostel: Colors.light.hostel,
  pg: Colors.light.pg,
  room: Colors.light.room,
  flat: Colors.light.flat,
};

export const GENDER_ICONS: Record<string, string> = {
  male: "male",
  female: "female",
  any: "users",
};

export const GENDER_LABELS: Record<string, string> = {
  male: "Boys Only",
  female: "Girls Only",
  any: "All Genders",
};

export function ListingCard({ listing, compact = false }: ListingCardProps) {
  const { isSaved, toggleSaved } = useListings();
  const saved = isSaved(listing.id);

  const handlePress = useCallback(() => {
    Haptics.selectionAsync();
    router.push({ pathname: "/listing/[id]", params: { id: listing.id } });
  }, [listing.id]);

  const handleSave = useCallback(
    (e: any) => {
      e.stopPropagation?.();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      toggleSaved(listing.id);
    },
    [listing.id, toggleSaved]
  );

  const typeColor = TYPE_COLORS[listing.type] || Colors.light.primary;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        compact && styles.compactCard,
        pressed && styles.pressed,
      ]}
      onPress={handlePress}
    >
      {/* Image area */}
      <View style={[styles.imagePlaceholder, { backgroundColor: typeColor + "22" }]}>
        <Feather
          name={listing.type === "hostel" ? "home" : listing.type === "pg" ? "users" : listing.type === "room" ? "square" : "layers"}
          size={compact ? 32 : 40}
          color={typeColor}
        />
        {/* Type badge */}
        <View style={[styles.typeBadge, { backgroundColor: typeColor }]}>
          <Text style={styles.typeBadgeText}>{TYPE_LABELS[listing.type]}</Text>
        </View>
        {/* Save button */}
        <Pressable style={styles.saveBtn} onPress={handleSave} hitSlop={10}>
          <Feather
            name={saved ? "bookmark" : "bookmark"}
            size={18}
            color={saved ? Colors.light.primary : "#fff"}
            style={{ opacity: saved ? 1 : 0.8 }}
          />
        </Pressable>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {listing.title}
          </Text>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{listing.price.toLocaleString("en-IN")}</Text>
          <Text style={styles.priceUnit}>/month</Text>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Feather name="map-pin" size={12} color={Colors.light.textSecondary} />
            <Text style={styles.infoText} numberOfLines={1}>
              {listing.distanceFromCollege} from college
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Feather
              name={listing.genderPreference === "male" ? "user" : listing.genderPreference === "female" ? "user" : "users"}
              size={12}
              color={Colors.light.textSecondary}
            />
            <Text style={styles.infoText}>{GENDER_LABELS[listing.genderPreference]}</Text>
          </View>
        </View>

        {!compact && (
          <View style={styles.amenitiesRow}>
            {listing.amenities.slice(0, 4).map((a) => (
              <View key={a} style={styles.amenityTag}>
                <Text style={styles.amenityText}>{a.charAt(0).toUpperCase() + a.slice(1)}</Text>
              </View>
            ))}
            {listing.amenities.length > 4 && (
              <View style={styles.amenityTag}>
                <Text style={styles.amenityText}>+{listing.amenities.length - 4}</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  compactCard: {
    width: 220,
    marginBottom: 0,
    marginRight: 12,
  },
  pressed: {
    opacity: 0.95,
    transform: [{ scale: 0.99 }],
  },
  imagePlaceholder: {
    height: 140,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  typeBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
  },
  saveBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 20,
    padding: 6,
  },
  content: {
    padding: 14,
    gap: 6,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
    flex: 1,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  price: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.light.primary,
  },
  priceUnit: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  infoRow: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  amenitiesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 2,
  },
  amenityTag: {
    backgroundColor: Colors.light.surfaceSecondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  amenityText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
});
