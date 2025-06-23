import axios from "axios"

// Remplacez par l'IP de votre machine si vous testez sur un appareil physique
//const BASE_URL = "http://192.168.238.167:3000/api"
//const BASE_URL = "http://192.168.43.167:3000/api"


const BASE_URL = "http://192.168.0.100:3000/api"
export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
})

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("Erreur API:", error.response?.data || error.message)
    return Promise.reject(error)
  },
)
