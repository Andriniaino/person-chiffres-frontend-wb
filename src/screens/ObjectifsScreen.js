"use client"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, RefreshControl } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useObjectifs } from "../context/ObjectifsContext"
import { useRealTimeUpdates } from "../hooks/useRealTimeUpdates"

export default function ObjectifsScreen({ navigation }) {
  const { objectifs, loading, refreshing, refreshObjectifs, deleteObjectif } = useObjectifs()

  // Activation des mises à jour en temps réel
  useRealTimeUpdates()

  const handleDeleteObjectif = async (id) => {
    Alert.alert("Supprimer l'objectif", "Êtes-vous sûr de vouloir supprimer cet objectif ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          const result = await deleteObjectif(id)
          if (!result.success) {
            Alert.alert("Erreur", result.message)
          }
        },
      },
    ])
  }

  const renderObjectif = ({ item }) => (
    <TouchableOpacity
      style={styles.objectifCard}
      onPress={() => navigation.navigate("ObjectifDetail", { objectif: item })}
    >
      <View style={styles.objectifHeader}>
        <Text style={styles.objectifTitle}>{item.title}</Text>
        <TouchableOpacity onPress={() => handleDeleteObjectif(item.id)} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={20} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      <Text style={styles.objectifDescription}>{item.description}</Text>

      <View style={styles.objectifMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="pricetag-outline" size={16} color="#666" />
          <Text style={styles.metaText}>{item.category}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="flag-outline" size={16} color="#666" />
          <Text style={styles.metaText}>
            {item.target_value} {item.unit}
          </Text>
        </View>
      </View>

      <Text style={styles.objectifDate}>Créé le {new Date(item.created_at).toLocaleDateString("fr-FR")}</Text>
    </TouchableOpacity>
  )

  return (
    <View style={styles.container}>
      <FlatList
        data={objectifs}
        renderItem={renderObjectif}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshObjectifs} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="list-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Aucun objectif pour le moment</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("AddObjectif")}>
              <Text style={styles.addButtonText}>Créer votre premier objectif</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate("AddObjectif")}>
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  objectifCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  objectifHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  objectifTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  deleteButton: {
    padding: 4,
  },
  objectifDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  objectifMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  metaText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 4,
  },
  objectifDate: {
    fontSize: 12,
    color: "#999",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    marginTop: 16,
    marginBottom: 24,
  },
  addButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  addButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#007AFF",
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
})
