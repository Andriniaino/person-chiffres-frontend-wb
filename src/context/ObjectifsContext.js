"use client"

import { createContext, useState, useContext, useEffect, useCallback } from "react"
import { api } from "../services/api"
import { useAuth } from "./AuthContext"

const ObjectifsContext = createContext()

export const useObjectifs = () => {
  const context = useContext(ObjectifsContext)
  if (!context) {
    throw new Error("useObjectifs must be used within an ObjectifsProvider")
  }
  return context
}

export const ObjectifsProvider = ({ children }) => {
  const [objectifs, setObjectifs] = useState([])
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const { user } = useAuth()

  // Fonction pour récupérer tous les objectifs
  const fetchObjectifs = useCallback(
    async (showLoading = true) => {
      if (!user) return

      try {
        if (showLoading) setLoading(true)
        const response = await api.get("/objectifs")
        setObjectifs(response.data.objectifs)
      } catch (error) {
        console.error("Erreur lors de la récupération des objectifs:", error)
      } finally {
        if (showLoading) setLoading(false)
      }
    },
    [user],
  )

  // Fonction pour rafraîchir les données
  const refreshObjectifs = useCallback(async () => {
    setRefreshing(true)
    await fetchObjectifs(false)
    setRefreshing(false)
  }, [fetchObjectifs])

  // Charger les objectifs au montage du composant
  useEffect(() => {
    if (user) {
      fetchObjectifs()
    }
  }, [user, fetchObjectifs])

  // Fonction pour ajouter un objectif
  const addObjectif = useCallback(async (objectifData) => {
    try {
      const response = await api.post("/objectifs", objectifData)
      const newObjectif = response.data.objectif

      // Mise à jour immédiate de l'état local
      setObjectifs((prev) => [newObjectif, ...prev])

      return { success: true, objectif: newObjectif }
    } catch (error) {
      console.error("Erreur lors de l'ajout de l'objectif:", error)
      return {
        success: false,
        message: error.response?.data?.message || "Erreur lors de l'ajout de l'objectif",
      }
    }
  }, [])

  // Fonction pour mettre à jour un objectif
  const updateObjectif = useCallback(async (id, updateData) => {
    try {
      const response = await api.put(`/objectifs/${id}`, updateData)
      const updatedObjectif = response.data.objectif

      // Mise à jour immédiate de l'état local
      setObjectifs((prev) => prev.map((obj) => (obj.id === id ? updatedObjectif : obj)))

      return { success: true, objectif: updatedObjectif }
    } catch (error) {
      console.error("Erreur lors de la mise à jour de l'objectif:", error)
      return {
        success: false,
        message: error.response?.data?.message || "Erreur lors de la mise à jour de l'objectif",
      }
    }
  }, [])

  // Fonction pour supprimer un objectif
  const deleteObjectif = useCallback(async (id) => {
    try {
      await api.delete(`/objectifs/${id}`)

      // Mise à jour immédiate de l'état local
      setObjectifs((prev) => prev.filter((obj) => obj.id !== id))

      return { success: true }
    } catch (error) {
      console.error("Erreur lors de la suppression de l'objectif:", error)
      return {
        success: false,
        message: error.response?.data?.message || "Erreur lors de la suppression de l'objectif",
      }
    }
  }, [])

  // Fonction pour ajouter des données à un objectif
  const addObjectifData = useCallback(async (objectifId, value) => {
    try {
      const response = await api.post(`/objectifs/${objectifId}/data`, { value })

      // Optionnel: rafraîchir les données de l'objectif spécifique
      // ou déclencher une mise à jour locale

      return { success: true, data: response.data.data }
    } catch (error) {
      console.error("Erreur lors de l'ajout de données:", error)
      return {
        success: false,
        message: error.response?.data?.message || "Erreur lors de l'ajout de données",
      }
    }
  }, [])

  const value = {
    objectifs,
    loading,
    refreshing,
    fetchObjectifs,
    refreshObjectifs,
    addObjectif,
    updateObjectif,
    deleteObjectif,
    addObjectifData,
  }

  return <ObjectifsContext.Provider value={value}>{children}</ObjectifsContext.Provider>
}
