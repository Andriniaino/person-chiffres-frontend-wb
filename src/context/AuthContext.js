"use client"

import { createContext, useState, useContext, useEffect } from "react"
import * as SecureStore from "expo-secure-store"
import { api } from "../services/api"

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuthState()
  }, [])

  const checkAuthState = async () => {
    try {
      const token = await SecureStore.getItemAsync("authToken")
      const userData = await SecureStore.getItemAsync("userData")

      if (token && userData) {
        setUser(JSON.parse(userData))
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`
      }
    } catch (error) {
      console.error("Erreur lors de la vérification de l'état d'authentification:", error)
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password })
      const { token, user: userData } = response.data

      await SecureStore.setItemAsync("authToken", token)
      await SecureStore.setItemAsync("userData", JSON.stringify(userData))

      api.defaults.headers.common["Authorization"] = `Bearer ${token}`
      setUser(userData)

      return { success: true }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Erreur de connexion",
      }
    }
  }

  const register = async (email, password) => {
    try {
      const response = await api.post("/auth/register", { email, password })
      const { token, user: userData } = response.data

      await SecureStore.setItemAsync("authToken", token)
      await SecureStore.setItemAsync("userData", JSON.stringify(userData))

      api.defaults.headers.common["Authorization"] = `Bearer ${token}`
      setUser(userData)

      return { success: true }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Erreur d'inscription",
      }
    }
  }

  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync("authToken")
      await SecureStore.deleteItemAsync("userData")
      delete api.defaults.headers.common["Authorization"]
      setUser(null)
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error)
    }
  }

  // Fonction pour mettre à jour les données utilisateur
  const updateUser = (newUserData) => {
    setUser((prev) => ({ ...prev, ...newUserData }))
  }

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
