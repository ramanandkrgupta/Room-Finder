import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { GENDER_LABELS, TYPE_COLORS, TYPE_LABELS } from "@/components/ListingCard";
import { type Amenity, useListings } from "@/context/ListingsContext";

const AMENITY_ICONS: Record<Amenity, string> = {
  wifi: "wifi",
  ac: "wind",
  gym: "activity",
  parking: "truck",
  laundry: "droplet",
  meals: "coffee",
  water: "droplet",
  electricity: "zap",
  security: "shield",
  cctv: "camera",
  lift: "arrow-up",
  furnished: "home",
};

const AMENITY_LABELS: Record<Amenity, string> = {
  wifi: "WiFi",
  ac: "Air Conditioning",
  gym: "Gym",
  parking: "Parking",
  laundry: "Laundry",
  meals: "Meals Included",
  water: "Water Supply",
  electricity: "Electricity",
  security: "Security",
  cctv: "CCTV",
  lift: "Lift / Elevator",
  furnished: "Furnished",
};

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { getListingById, isSaved, toggleSaved } = useListings();
  const listing = getListingById(id);
  const saved = isSaved(id);

  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  if (!listing) {
    return (
      <View style={styles.notFound}>
        <Feather name="alert-circle" size={48} color={Colors.light.textTertiary} />
        <Text style={styles.notFoundText}>Listing not found</Text>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const typeColor = TYPE_COLORS[listing.type] || Colors.light.primary;

  const handleCall = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Linking.openURL(`tel:${listing.ownerPhone}`);
  };

  const handleEmail = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`mailto:${listing.ownerEmail}?subject=Inquiry about ${listing.title}`);
  };

  const handleWhatsApp = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const message = encodeURIComponent(
      `Hi, I'm interested in your listing: ${listing.title}. Is it still available?`
    );
    Linking.openURL(`whatsapp://send?phone=91${listing.ownerPhone}&text=${message}`).catch(() => {
      Alert.alert("WhatsApp not installed", "Please call or email the owner.");
    });
  };

  const handleSave = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleSaved(listing.id);
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    return `${days} days ago`;
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Image area */}
        <View style={[styles.imageBanner, { backgroundColor: typeColor + "22" }]}>
          <Feather
            name={
              listing.type === "hostel"
                ? "home"
                : listing.type === "pg"
                ? "users"
                : listing.type === "room"
                ? "square"
                : "layers"
            }
            size={64}
            color={typeColor}
          />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Header row */}
          <View style={styles.headerRow}>
            <View style={[styles.badge, { backgroundColor: typeColor }]}>
              <Text style={styles.badgeText}>{TYPE_LABELS[listing.type]}</Text>
            </View>
            <Pressable onPress={handleSave} style={styles.saveIconBtn}>
              <Feather
                name="bookmark"
                size={22}
                color={saved ? Colors.light.primary : Colors.light.textSecondary}
              />
            </Pressable>
          </View>

          <Text style={styles.title}>{listing.title}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{listing.price.toLocaleString("en-IN")}</Text>
            <Text style={styles.priceUnit}>/month</Text>
          </View>

          {/* Info chips */}
          <View style={styles.infoChips}>
            <View style={styles.infoChip}>
              <Feather name="map-pin" size={14} color={Colors.light.primary} />
              <Text style={styles.infoChipText}>{listing.distanceFromCollege} from college</Text>
            </View>
            <View style={styles.infoChip}>
              <Feather name="users" size={14} color={Colors.light.primary} />
              <Text style={styles.infoChipText}>{GENDER_LABELS[listing.genderPreference]}</Text>
            </View>
            <View style={styles.infoChip}>
              <Feather name={listing.furnished ? "check-circle" : "x-circle"} size={14} color={listing.furnished ? Colors.light.success : Colors.light.textSecondary} />
              <Text style={styles.infoChipText}>{listing.furnished ? "Furnished" : "Unfurnished"}</Text>
            </View>
          </View>

          {/* Address */}
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <Feather name="map-pin" size={16} color={Colors.light.primary} />
              <Text style={styles.cardTitle}>Address</Text>
            </View>
            <Text style={styles.cardText}>{listing.address}</Text>
          </View>

          {/* Description */}
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <Feather name="file-text" size={16} color={Colors.light.primary} />
              <Text style={styles.cardTitle}>About this Place</Text>
            </View>
            <Text style={styles.cardText}>{listing.description}</Text>
          </View>

          {/* Amenities */}
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <Feather name="star" size={16} color={Colors.light.primary} />
              <Text style={styles.cardTitle}>Amenities</Text>
            </View>
            <View style={styles.amenityGrid}>
              {listing.amenities.map((a) => (
                <View key={a} style={styles.amenityItem}>
                  <Feather
                    name={AMENITY_ICONS[a] as any}
                    size={16}
                    color={Colors.light.primary}
                  />
                  <Text style={styles.amenityLabel}>{AMENITY_LABELS[a]}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Owner */}
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <Feather name="user" size={16} color={Colors.light.primary} />
              <Text style={styles.cardTitle}>Owner / Contact</Text>
            </View>
            <View style={styles.ownerRow}>
              <View style={styles.ownerAvatar}>
                <Text style={styles.ownerInitial}>
                  {listing.ownerName[0].toUpperCase()}
                </Text>
              </View>
              <View>
                <Text style={styles.ownerName}>{listing.ownerName}</Text>
                <Text style={styles.ownerPhone}>{listing.ownerPhone}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.timeAgo}>Posted {timeAgo(listing.createdAt)}</Text>

          <View style={{ height: bottomInset + 100 }} />
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={[styles.ctaBar, { paddingBottom: bottomInset + 16 }]}>
        <Pressable style={[styles.ctaBtn, styles.whatsappBtn]} onPress={handleWhatsApp}>
          <Feather name="message-circle" size={18} color="#fff" />
          <Text style={styles.ctaBtnText}>WhatsApp</Text>
        </Pressable>
        <Pressable style={[styles.ctaBtn, styles.callBtn]} onPress={handleCall}>
          <Feather name="phone" size={18} color="#fff" />
          <Text style={styles.ctaBtnText}>Call Now</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {},
  imageBanner: {
    height: 240,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 20,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
  },
  saveIconBtn: {
    padding: 8,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
    lineHeight: 30,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginTop: 8,
    marginBottom: 16,
  },
  price: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.light.primary,
  },
  priceUnit: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  infoChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  infoChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  infoChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.primary,
  },
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  cardText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    lineHeight: 22,
  },
  amenityGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  amenityItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    width: "47%",
  },
  amenityLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.text,
  },
  ownerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  ownerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  ownerInitial: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  ownerName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  ownerPhone: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  timeAgo: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
    textAlign: "center",
    marginTop: 8,
  },
  ctaBar: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 12,
    backgroundColor: Colors.light.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  ctaBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
  },
  whatsappBtn: {
    backgroundColor: "#25D366",
  },
  callBtn: {
    backgroundColor: Colors.light.primary,
  },
  ctaBtnText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    backgroundColor: Colors.light.background,
  },
  notFoundText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
  },
  backBtn: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backBtnText: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
  },
});
