"use client"

import { useEffect, useRef, useCallback } from "react"
import { AppState } from "react-native"

export const useAutoRefresh = (refreshFunction, interval = 30000) => {
  const intervalRef = useRef(null)
  const appStateRef = useRef(AppState.currentState)

  const startAutoRefresh = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }

    intervalRef.current = setInterval(() => {
      if (appStateRef.current === "active") {
        refreshFunction()
      }
    }, interval)
  }, [refreshFunction, interval])

  const stopAutoRefresh = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (appStateRef.current.match(/inactive|background/) && nextAppState === "active") {
        // L'app revient au premier plan, rafraîchir immédiatement
        refreshFunction()
        startAutoRefresh()
      } else if (nextAppState.match(/inactive|background/)) {
        // L'app passe en arrière-plan, arrêter le rafraîchissement
        stopAutoRefresh()
      }
      appStateRef.current = nextAppState
    }

    const subscription = AppState.addEventListener("change", handleAppStateChange)

    // Démarrer le rafraîchissement automatique
    startAutoRefresh()

    return () => {
      subscription?.remove()
      stopAutoRefresh()
    }
  }, [refreshFunction, startAutoRefresh, stopAutoRefresh])

  return { startAutoRefresh, stopAutoRefresh }
}
