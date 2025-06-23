"use client"

import { useCallback } from "react"
import { useObjectifs } from "../context/ObjectifsContext"
import { useAutoRefresh } from "./useAutoRefresh"

export const useRealTimeUpdates = () => {
  const { refreshObjectifs } = useObjectifs()

  // Rafraîchissement automatique toutes les 30 secondes
  const { startAutoRefresh, stopAutoRefresh } = useAutoRefresh(refreshObjectifs, 30000)

  // Fonction pour forcer une mise à jour
  const forceUpdate = useCallback(() => {
    refreshObjectifs()
  }, [refreshObjectifs])

  return {
    forceUpdate,
    startAutoRefresh,
    stopAutoRefresh,
  }
}
