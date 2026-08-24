import { Tabs } from 'expo-router';
import { Home, LayoutGrid, MessageCircle, User } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { View, StyleSheet } from 'react-native';

export default function TabLayout() {
  const { theme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          position: 'absolute',
          bottom: 16,
          left: 16,
          right: 16,
          elevation: 12,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.4,
          shadowRadius: 20,
          backgroundColor: theme.tabBar,
          borderRadius: 9999,
          height: 68,
          paddingBottom: 10,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: theme.tabBarBorder,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View style={[focused && { backgroundColor: theme.primaryGlow, borderRadius: 12, padding: 4 }]}>
              <Home size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: 'Categories',
          tabBarIcon: ({ color, focused }) => (
            <View style={[focused && { backgroundColor: theme.primaryGlow, borderRadius: 12, padding: 4 }]}>
              <LayoutGrid size={22} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Ask AI',
          tabBarIcon: ({ color, focused }) => (
            <View style={[focused && { backgroundColor: theme.aiGlow, borderRadius: 12, padding: 4 }]}>
              <MessageCircle size={22} color={focused ? theme.aiAccent : color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <View style={[focused && { backgroundColor: theme.primaryGlow, borderRadius: 12, padding: 4 }]}>
              <User size={22} color={color} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
