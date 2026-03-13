import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useListings } from "@/context/ListingsContext";
import { useUser } from "@/context/UserContext";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useUser();
  const { getMyListings, deleteListing } = useListings();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [email, setEmail] = useState(user?.email || "");
  const [college, setCollege] = useState(user?.college || "");

  const myListings = getMyListings(user?.phone || "");

  const handleSave = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateUser({ name, phone, email, college });
    setEditing(false);
  };

  const handleDelete = (id: string, title: string) => {
    Alert.alert("Delete Listing", `Delete "${title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          deleteListing(id);
        },
      },
    ]);
  };

  const initials = (user?.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <ScrollView
      style={styles.container}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingTop: topInset + 16 }}>
        {/* Profile header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || "Student"}</Text>
            <Text style={styles.profileCollege}>{user?.college || "Your College"}</Text>
          </View>
          <Pressable
            style={styles.editBtn}
            onPress={() => {
              if (editing) handleSave();
              else setEditing(true);
            }}
          >
            <Feather name={editing ? "check" : "edit-2"} size={18} color={Colors.light.primary} />
          </Pressable>
        </View>

        {/* Edit form */}
        {editing && (
          <View style={styles.editForm}>
            <Text style={styles.sectionTitle}>Edit Profile</Text>
            {[
              { label: "Name", value: name, setter: setName, placeholder: "Your name" },
              { label: "Phone", value: phone, setter: setPhone, placeholder: "Phone number", keyboard: "phone-pad" as const },
              { label: "Email", value: email, setter: setEmail, placeholder: "Email", keyboard: "email-address" as const },
              { label: "College", value: college, setter: setCollege, placeholder: "College name" },
            ].map((f) => (
              <View key={f.label} style={styles.formField}>
                <Text style={styles.formLabel}>{f.label}</Text>
                <TextInput
                  style={styles.formInput}
                  value={f.value}
                  onChangeText={f.setter}
                  placeholder={f.placeholder}
                  placeholderTextColor={Colors.light.textTertiary}
                  keyboardType={f.keyboard}
                  autoCapitalize="none"
                />
              </View>
            ))}
            <Pressable style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </Pressable>
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{myListings.length}</Text>
            <Text style={styles.statLabel}>My Listings</Text>
          </View>
          <View style={[styles.statCard, styles.statCardMiddle]}>
            <Feather name="map-pin" size={20} color={Colors.light.primary} />
            <Text style={styles.statLabel}>{user?.college || "College"}</Text>
          </View>
          <View style={styles.statCard}>
            <Feather name="shield" size={20} color={Colors.light.success} />
            <Text style={styles.statLabel}>Verified</Text>
          </View>
        </View>

        {/* My Listings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Listings</Text>
            <Pressable onPress={() => router.push("/post")}>
              <View style={styles.addBtn}>
                <Feather name="plus" size={16} color={Colors.light.primary} />
                <Text style={styles.addBtnText}>Add New</Text>
              </View>
            </Pressable>
          </View>

          {myListings.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather name="home" size={36} color={Colors.light.textTertiary} />
              <Text style={styles.emptyTitle}>No listings yet</Text>
              <Text style={styles.emptyText}>
                Post your first listing to help students find accommodation
              </Text>
              <Pressable style={styles.postBtn} onPress={() => router.push("/post")}>
                <Feather name="plus" size={16} color="#fff" />
                <Text style={styles.postBtnText}>Post a Listing</Text>
              </Pressable>
            </View>
          ) : (
            myListings.map((l) => (
              <View key={l.id} style={styles.myListingCard}>
                <Pressable
                  style={styles.myListingContent}
                  onPress={() =>
                    router.push({ pathname: "/listing/[id]", params: { id: l.id } })
                  }
                >
                  <View
                    style={[
                      styles.myListingIcon,
                      {
                        backgroundColor:
                          l.type === "hostel"
                            ? Colors.light.hostel + "22"
                            : l.type === "pg"
                            ? Colors.light.pg + "22"
                            : l.type === "room"
                            ? Colors.light.room + "22"
                            : Colors.light.flat + "22",
                      },
                    ]}
                  >
                    <Feather
                      name={
                        l.type === "hostel"
                          ? "home"
                          : l.type === "pg"
                          ? "users"
                          : l.type === "room"
                          ? "square"
                          : "layers"
                      }
                      size={20}
                      color={
                        l.type === "hostel"
                          ? Colors.light.hostel
                          : l.type === "pg"
                          ? Colors.light.pg
                          : l.type === "room"
                          ? Colors.light.room
                          : Colors.light.flat
                      }
                    />
                  </View>
                  <View style={styles.myListingInfo}>
                    <Text style={styles.myListingTitle} numberOfLines={1}>
                      {l.title}
                    </Text>
                    <Text style={styles.myListingPrice}>
                      ₹{l.price.toLocaleString("en-IN")}/month
                    </Text>
                    <Text style={styles.myListingAddress} numberOfLines={1}>
                      {l.address}
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(l.id, l.title)}
                >
                  <Feather name="trash-2" size={18} color={Colors.light.error} />
                </Pressable>
              </View>
            ))
          )}
        </View>

        {/* Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Details</Text>
          {[
            { icon: "phone", label: user?.phone || "—" },
            { icon: "mail", label: user?.email || "—" },
            { icon: "map-pin", label: user?.college || "—" },
          ].map((item) => (
            <View key={item.icon} style={styles.contactRow}>
              <Feather name={item.icon as any} size={16} color={Colors.light.textSecondary} />
              <Text style={styles.contactText}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: Platform.OS === "web" ? 100 : 120 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 14,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.light.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
  },
  profileCollege: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  editBtn: {
    backgroundColor: Colors.light.primaryLight,
    borderRadius: 10,
    padding: 10,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.light.surface,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  statCardMiddle: {},
  statValue: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addBtnText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.primary,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 10,
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderStyle: "dashed",
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    textAlign: "center",
    paddingHorizontal: 30,
  },
  postBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 6,
  },
  postBtnText: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  myListingCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  myListingContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  myListingIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  myListingInfo: {
    flex: 1,
  },
  myListingTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  myListingPrice: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.primary,
    marginTop: 2,
  },
  myListingAddress: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  deleteBtn: {
    padding: 8,
  },
  editForm: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 10,
  },
  formField: {
    gap: 6,
  },
  formLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  formInput: {
    backgroundColor: Colors.light.background,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  saveBtn: {
    backgroundColor: Colors.light.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 6,
  },
  saveBtnText: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.borderLight,
  },
  contactText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.text,
  },
});
