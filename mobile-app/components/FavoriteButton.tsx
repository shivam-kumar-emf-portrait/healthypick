import React, { useState, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator, Platform, ToastAndroid, Alert } from 'react-native';
import { Heart } from 'lucide-react-native';
import { api } from '../lib/api';
import { useTheme } from '../context/ThemeContext';

interface FavoriteButtonProps {
  productId: string;
  size?: number;
}

export const FavoriteButton: React.FC<FavoriteButtonProps> = ({ productId, size = 24 }) => {
  const { theme } = useTheme();
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    loadFavoriteStatus();
  }, [productId]);

  const loadFavoriteStatus = async () => {
    try {
      const res = await api.get(`/favorites/${productId}`);
      setIsFavorite(res.data.favorited);
    } catch (error) {
      console.error('Failed to load favorite status', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    if (toggling) return;
    setToggling(true);
    
    // Optimistic update
    setIsFavorite(prev => !prev);
    
    try {
      const res = await api.post(`/favorites/${productId}/toggle`);
      const newStatus = res.data.favorited;
      setIsFavorite(newStatus);
      
      // Feedback
      if (Platform.OS === 'android') {
        ToastAndroid.show(newStatus ? 'Product saved.' : 'Product removed from saved.', ToastAndroid.SHORT);
      }
    } catch (error: any) {
      console.error('Failed to toggle favorite', error);
      // Revert on error
      setIsFavorite(prev => !prev);
      
      if (Platform.OS === 'android') {
        ToastAndroid.show(error?.response?.data?.message || 'Failed to update saved status', ToastAndroid.SHORT);
      } else {
        Alert.alert('Error', error?.response?.data?.message || 'Failed to update saved status');
      }
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return <ActivityIndicator size="small" color={theme.textSecondary} style={{ padding: 8 }} />;
  }

  return (
    <TouchableOpacity onPress={toggleFavorite} style={styles.button} disabled={toggling}>
      <Heart
        size={size}
        color={isFavorite ? '#ef4444' : theme.textSecondary}
        fill={isFavorite ? '#ef4444' : 'transparent'}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    padding: 8,
  },
});
