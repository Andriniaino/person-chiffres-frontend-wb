"use client"
import { NavigationContainer } from "@react-navigation/native"
import { createStackNavigator } from "@react-navigation/stack"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { Ionicons } from "@expo/vector-icons"

// Import des écrans
import LoginScreen from "./src/screens/LoginScreen"
import RegisterScreen from "./src/screens/RegisterScreen"
import HomeScreen from "./src/screens/HomeScreen"
import ObjectifsScreen from "./src/screens/ObjectifsScreen"
import AddObjectifScreen from "./src/screens/AddObjectifScreen"
import ObjectifDetailScreen from "./src/screens/ObjectifDetailScreen"
import ProfileScreen from "./src/screens/ProfileScreen"

// Import des contextes
import { AuthProvider, useAuth } from "./src/context/AuthContext"
import { ObjectifsProvider } from "./src/context/ObjectifsContext"

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  )
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName

          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline"
          } else if (route.name === "Objectifs") {
            iconName = focused ? "list" : "list-outline"
          } else if (route.name === "Profile") {
            iconName = focused ? "person" : "person-outline"
          }

          return <Ionicons name={iconName} size={size} color={color} />
        },
        tabBarActiveTintColor: "#007AFF",
        tabBarInactiveTintColor: "gray",
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: "Accueil" }} />
      <Tab.Screen name="Objectifs" component={ObjectifsStack} options={{ title: "Objectifs", headerShown: false }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: "Profil" }} />
    </Tab.Navigator>
  )
}

function ObjectifsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ObjectifsList" component={ObjectifsScreen} options={{ title: "Mes Objectifs" }} />
      <Stack.Screen name="AddObjectif" component={AddObjectifScreen} options={{ title: "Nouvel Objectif" }} />
      <Stack.Screen name="ObjectifDetail" component={ObjectifDetailScreen} options={{ title: "Détail Objectif" }} />
    </Stack.Navigator>
  )
}

function AppNavigator() {
  const { user, loading } = useAuth()

  if (loading) {
    return null // Ou un écran de chargement
  }

  return (
    <NavigationContainer>
      {user ? (
        <ObjectifsProvider>
          <MainTabs />
        </ObjectifsProvider>
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  )
}
