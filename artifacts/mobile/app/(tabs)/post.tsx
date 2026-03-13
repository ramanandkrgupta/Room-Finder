import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import {
  type Amenity,
  type GenderPreference,
  type ListingType,
  useListings,
} from "@/context/ListingsContext";
import { useUser } from "@/context/UserContext";

const TYPES: { label: string; value: ListingType; icon: string }[] = [
  { label: "Hostel", value: "hostel", icon: "home" },
  { label: "PG", value: "pg", icon: "users" },
  { label: "Room", value: "room", icon: "square" },
  { label: "Flat", value: "flat", icon: "layers" },
];

const GENDERS: { label: string; value: GenderPreference }[] = [
  { label: "Boys Only", value: "male" },
  { label: "Girls Only", value: "female" },
  { label: "Any Gender", value: "any" },
];

const AMENITY_LIST: { label: string; value: Amenity; icon: string }[] = [
  { label: "WiFi", value: "wifi", icon: "wifi" },
  { label: "AC", value: "ac", icon: "wind" },
  { label: "Meals", value: "meals", icon: "coffee" },
  { label: "Parking", value: "parking", icon: "truck" },
  { label: "Gym", value: "gym", icon: "activity" },
  { label: "Laundry", value: "laundry", icon: "droplet" },
  { label: "Water", value: "water", icon: "droplets" as any },
  { label: "Electricity", value: "electricity", icon: "zap" },
  { label: "Security", value: "security", icon: "shield" },
  { label: "CCTV", value: "cctv", icon: "camera" },
  { label: "Lift", value: "lift", icon: "arrow-up" },
  { label: "Furnished", value: "furnished", icon: "home" },
];

export default function PostScreen() {
  const insets = useSafeAreaInsets();
  const { addListing } = useListings();
  const { user } = useUser();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const [title, setTitle] = useState("");
  const [type, setType] = useState<ListingType>("hostel");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [gender, setGender] = useState<GenderPreference>("any");
  const [furnished, setFurnished] = useState(false);
  const [address, setAddress] = useState("");
  const [distance, setDistance] = useState("");
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [ownerName, setOwnerName] = useState(user?.name || "");
  const [ownerPhone, setOwnerPhone] = useState(user?.phone || "");
  const [ownerEmail, setOwnerEmail] = useState(user?.email || "");
  const [submitting, setSubmitting] = useState(false);

  const toggleAmenity = (a: Amenity) => {
    setAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !price || !address.trim() || !distance.trim()) {
      Alert.alert("Missing Info", "Please fill in all required fields.");
      return;
    }
    if (!ownerName.trim() || !ownerPhone.trim()) {
      Alert.alert("Missing Info", "Please enter contact details.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSubmitting(true);
    try {
      addListing({
        title: title.trim(),
        type,
        description: description.trim(),
        price: parseFloat(price),
        genderPreference: gender,
        furnished,
        address: address.trim(),
        distanceFromCollege: distance.trim(),
        amenities,
        images: [],
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        ownerEmail: ownerEmail.trim(),
      });
      Alert.alert("Success!", "Your listing has been posted.", [
        { text: "View", onPress: () => router.push("/") },
        { text: "OK" },
      ]);
      // Reset form
      setTitle("");
      setDescription("");
      setPrice("");
      setAddress("");
      setDistance("");
      setAmenities([]);
      setType("hostel");
      setGender("any");
      setFurnished(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topInset + 16 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.pageTitle}>Post a Listing</Text>
        <Text style={styles.pageSubtitle}>
          Help students find the perfect accommodation
        </Text>

        {/* Type */}
        <Text style={styles.label}>Property Type *</Text>
        <View style={styles.typeGrid}>
          {TYPES.map((t) => {
            const active = type === t.value;
            return (
              <Pressable
                key={t.value}
                style={[styles.typeCard, active && styles.typeCardActive]}
                onPress={() => setType(t.value)}
              >
                <Feather
                  name={t.icon as any}
                  size={20}
                  color={active ? Colors.light.primary : Colors.light.textSecondary}
                />
                <Text style={[styles.typeCardText, active && styles.typeCardTextActive]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Title */}
        <Text style={styles.label}>Listing Title *</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Sunrise Boys Hostel"
          placeholderTextColor={Colors.light.textTertiary}
        />

        {/* Description */}
        <Text style={styles.label}>Description *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Describe the property, rules, nearby landmarks..."
          placeholderTextColor={Colors.light.textTertiary}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        {/* Price */}
        <Text style={styles.label}>Monthly Rent (₹) *</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          placeholder="e.g. 7500"
          placeholderTextColor={Colors.light.textTertiary}
          keyboardType="numeric"
        />

        {/* Gender */}
        <Text style={styles.label}>Gender Preference</Text>
        <View style={styles.chipRow}>
          {GENDERS.map((g) => (
            <Pressable
              key={g.value}
              style={[styles.chip, gender === g.value && styles.chipActive]}
              onPress={() => setGender(g.value)}
            >
              <Text style={[styles.chipText, gender === g.value && styles.chipTextActive]}>
                {g.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Furnished */}
        <View style={styles.switchRow}>
          <View>
            <Text style={styles.label}>Furnished</Text>
            <Text style={styles.switchDesc}>Is the property furnished?</Text>
          </View>
          <Switch
            value={furnished}
            onValueChange={setFurnished}
            trackColor={{ true: Colors.light.primary }}
            thumbColor="#fff"
          />
        </View>

        {/* Address */}
        <Text style={styles.label}>Address *</Text>
        <TextInput
          style={styles.input}
          value={address}
          onChangeText={setAddress}
          placeholder="Full address"
          placeholderTextColor={Colors.light.textTertiary}
        />

        {/* Distance */}
        <Text style={styles.label}>Distance from College *</Text>
        <TextInput
          style={styles.input}
          value={distance}
          onChangeText={setDistance}
          placeholder="e.g. 500m or 1.2km"
          placeholderTextColor={Colors.light.textTertiary}
        />

        {/* Amenities */}
        <Text style={styles.label}>Amenities</Text>
        <View style={styles.amenityGrid}>
          {AMENITY_LIST.map((a) => {
            const active = amenities.includes(a.value);
            return (
              <Pressable
                key={a.value}
                style={[styles.amenityItem, active && styles.amenityItemActive]}
                onPress={() => toggleAmenity(a.value)}
              >
                <Feather
                  name={a.icon as any}
                  size={16}
                  color={active ? Colors.light.primary : Colors.light.textSecondary}
                />
                <Text style={[styles.amenityItemText, active && styles.amenityItemTextActive]}>
                  {a.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Contact */}
        <View style={styles.divider} />
        <Text style={styles.sectionTitle}>Contact Info</Text>

        <Text style={styles.label}>Owner Name *</Text>
        <TextInput
          style={styles.input}
          value={ownerName}
          onChangeText={setOwnerName}
          placeholder="Your name"
          placeholderTextColor={Colors.light.textTertiary}
        />

        <Text style={styles.label}>Phone Number *</Text>
        <TextInput
          style={styles.input}
          value={ownerPhone}
          onChangeText={setOwnerPhone}
          placeholder="10-digit mobile number"
          placeholderTextColor={Colors.light.textTertiary}
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={ownerEmail}
          onChangeText={setOwnerEmail}
          placeholder="your@email.com"
          placeholderTextColor={Colors.light.textTertiary}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {/* Submit */}
        <Pressable
          style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          <Feather name="plus-circle" size={20} color="#fff" />
          <Text style={styles.submitBtnText}>
            {submitting ? "Posting..." : "Post Listing"}
          </Text>
        </Pressable>

        <View style={{ height: Platform.OS === "web" ? 100 : 120 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scroll: {
    paddingHorizontal: 20,
  },
  pageTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
  },
  pageSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 4,
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  typeCard: {
    flex: 1,
    minWidth: "45%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
  },
  typeCardActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  typeCardText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  typeCardTextActive: {
    color: Colors.light.primary,
    fontFamily: "Inter_600SemiBold",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.surface,
  },
  chipActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  chipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.text,
  },
  chipTextActive: {
    color: "#fff",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  switchDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  amenityGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  amenityItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.surface,
  },
  amenityItemActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  amenityItemText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  amenityItemTextActive: {
    color: Colors.light.primary,
    fontFamily: "Inter_500Medium",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginTop: 24,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
    marginBottom: 4,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.light.primary,
    borderRadius: 14,
    paddingVertical: 18,
    marginTop: 24,
  },
  submitBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});
