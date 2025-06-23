"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Dimensions } from "react-native"
import { LineChart } from "react-native-chart-kit"
import { Ionicons } from "@expo/vector-icons"
import { api } from "../services/api"

const screenWidth = Dimensions.get("window").width

export default function ObjectifDetailScreen({ route, navigation }) {
  const { objectif } = route.params
  const [data, setData] = useState([])
  const [newValue, setNewValue] = useState("")
  const [loading, setLoading] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editedObjectif, setEditedObjectif] = useState(objectif)

  useEffect(() => {
    fetchObjectifData()
  }, [])

  const fetchObjectifData = async () => {
    try {
      const response = await api.get(`/objectifs/${objectif.id}`)
      setData(response.data.data)
    } catch (error) {
      console.error("Erreur lors de la récupération des données:", error)
    }
  }

  const addDataPoint = async () => {
    if (!newValue || isNaN(Number.parseFloat(newValue))) {
      Alert.alert("Erreur", "Veuillez entrer une valeur numérique valide")
      return
    }

    setLoading(true)
    try {
      await api.post(`/objectifs/${objectif.id}/data`, {
        value: Number.parseFloat(newValue),
      })

      setNewValue("")
      await fetchObjectifData()
      Alert.alert("Succès", "Donnée ajoutée avec succès")
    } catch (error) {
      Alert.alert("Erreur", "Impossible d'ajouter la donnée")
    } finally {
      setLoading(false)
    }
  }

  const updateObjectif = async () => {
    setLoading(true)
    try {
      await api.put(`/objectifs/${objectif.id}`, editedObjectif)
      Alert.alert("Succès", "Objectif mis à jour avec succès")
      setEditMode(false)
    } catch (error) {
      Alert.alert("Erreur", "Impossible de mettre à jour l'objectif")
    } finally {
      setLoading(false)
    }
  }

  const prepareChartData = () => {
    if (data.length === 0) {
      return {
        labels: ["Aucune donnée"],
        datasets: [{ data: [0] }],
      }
    }

    const labels = data.map((item, index) => `J${index + 1}`)
    const values = data.map((item) => item.value)

    return {
      labels: labels.slice(-7), // Derniers 7 points
      datasets: [{ data: values.slice(-7) }],
    }
  }

  const chartConfig = {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: "6",
      strokeWidth: "2",
      stroke: "#007AFF",
    },
  }

  const currentValue = data.length > 0 ? data[data.length - 1].value : 0
  const progress = (currentValue / objectif.target_value) * 100

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          {editMode ? (
            <TextInput
              style={styles.titleInput}
              value={editedObjectif.title}
              onChangeText={(text) => setEditedObjectif({ ...editedObjectif, title: text })}
            />
          ) : (
            <Text style={styles.title}>{objectif.title}</Text>
          )}
          <TouchableOpacity onPress={() => setEditMode(!editMode)} style={styles.editButton}>
            <Ionicons name={editMode ? "checkmark" : "pencil"} size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>

        {editMode ? (
          <View>
            <TextInput
              style={styles.descriptionInput}
              value={editedObjectif.description}
              onChangeText={(text) => setEditedObjectif({ ...editedObjectif, description: text })}
              multiline
            />
            <View style={styles.editRow}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                value={editedObjectif.category}
                onChangeText={(text) => setEditedObjectif({ ...editedObjectif, category: text })}
                placeholder="Catégorie"
              />
              <TextInput
                style={[styles.input, styles.halfInput]}
                value={editedObjectif.unit}
                onChangeText={(text) => setEditedObjectif({ ...editedObjectif, unit: text })}
                placeholder="Unité"
              />
            </View>
            <TextInput
              style={styles.input}
              value={editedObjectif.target_value?.toString()}
              onChangeText={(text) =>
                setEditedObjectif({ ...editedObjectif, target_value: Number.parseFloat(text) || 0 })
              }
              placeholder="Valeur cible"
              keyboardType="numeric"
            />
            <TouchableOpacity style={styles.saveButton} onPress={updateObjectif} disabled={loading}>
              <Text style={styles.saveButtonText}>{loading ? "Sauvegarde..." : "Sauvegarder"}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <Text style={styles.description}>{objectif.description}</Text>
            <View style={styles.metaContainer}>
              <View style={styles.metaItem}>
                <Ionicons name="pricetag" size={16} color="#666" />
                <Text style={styles.metaText}>{objectif.category}</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="flag" size={16} color="#666" />
                <Text style={styles.metaText}>
                  {objectif.target_value} {objectif.unit}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>

      <View style={styles.progressContainer}>
        <Text style={styles.progressTitle}>Progression</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${Math.min(progress, 100)}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {currentValue} / {objectif.target_value} {objectif.unit} ({progress.toFixed(1)}%)
        </Text>
      </View>

      {data.length > 0 && (
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Évolution</Text>
          <LineChart
            data={prepareChartData()}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        </View>
      )}

      <View style={styles.addDataContainer}>
        <Text style={styles.addDataTitle}>Ajouter une nouvelle valeur</Text>
        <View style={styles.addDataRow}>
          <TextInput
            style={styles.valueInput}
            value={newValue}
            onChangeText={setNewValue}
            placeholder={`Valeur en ${objectif.unit}`}
            keyboardType="numeric"
          />
          <TouchableOpacity style={styles.addButton} onPress={addDataPoint} disabled={loading}>
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.dataHistory}>
        <Text style={styles.historyTitle}>Historique des données</Text>
        {data.length === 0 ? (
          <Text style={styles.noDataText}>Aucune donnée enregistrée</Text>
        ) : (
          data
            .slice()
            .reverse()
            .map((item, index) => (
              <View key={item.id} style={styles.dataItem}>
                <Text style={styles.dataValue}>
                  {item.value} {objectif.unit}
                </Text>
                <Text style={styles.dataDate}>{new Date(item.created_at).toLocaleDateString("fr-FR")}</Text>
              </View>
            ))
        )}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  header: {
    backgroundColor: "white",
    padding: 20,
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    paddingBottom: 4,
  },
  editButton: {
    padding: 8,
  },
  description: {
    fontSize: 16,
    color: "#666",
    marginBottom: 16,
  },
  descriptionInput: {
    fontSize: 16,
    color: "#666",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    minHeight: 80,
    textAlignVertical: "top",
  },
  editRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "white",
  },
  halfInput: {
    width: "48%",
  },
  saveButton: {
    backgroundColor: "#34C759",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    marginTop: 12,
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  metaContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  metaText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 4,
  },
  progressContainer: {
    backgroundColor: "white",
    padding: 20,
    marginBottom: 10,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#007AFF",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  chartContainer: {
    backgroundColor: "white",
    padding: 20,
    marginBottom: 10,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  chart: {
    borderRadius: 16,
  },
  addDataContainer: {
    backgroundColor: "white",
    padding: 20,
    marginBottom: 10,
  },
  addDataTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  addDataRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  valueInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginRight: 12,
  },
  addButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  dataHistory: {
    backgroundColor: "white",
    padding: 20,
    marginBottom: 20,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  noDataText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    fontStyle: "italic",
  },
  dataItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  dataValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  dataDate: {
    fontSize: 14,
    color: "#666",
  },
})
