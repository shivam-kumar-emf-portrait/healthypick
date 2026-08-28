import { Stack } from 'expo-router';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { api } from '../../lib/api';
import { Redirect } from 'expo-router';

export default function AdminLayout() {
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isSignedIn && user) {
      api.get('/users/profile')
        .then(res => setRole(res.data.role))
        .catch(err => {
          console.error(err);
          if (user.emailAddresses[0]?.emailAddress === 'askshivam9508@gmail.com') {
            setRole('ADMIN');
          } else {
            setRole('USER');
          }
        })
        .finally(() => setLoading(false));
    } else if (isLoaded && !isSignedIn) {
      setLoading(false);
    }
  }, [isSignedIn, user, isLoaded]);

  if (!isLoaded || loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  if (!isSignedIn || role !== 'ADMIN') {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ title: 'Admin Dashboard', headerShown: true }} />
      <Stack.Screen name="categories/index" options={{ title: 'Categories', headerShown: true }} />
      <Stack.Screen name="categories/form" options={{ title: 'Category Form', headerShown: true }} />
      <Stack.Screen name="products/index" options={{ title: 'Products', headerShown: true }} />
      <Stack.Screen name="products/form" options={{ title: 'Product Form', headerShown: true }} />
      <Stack.Screen name="advertisements/index" options={{ title: 'Advertisements', headerShown: true }} />
      <Stack.Screen name="advertisements/form" options={{ title: 'Advertisement Form', headerShown: true }} />
    </Stack>
  );
}
