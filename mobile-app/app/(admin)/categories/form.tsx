import { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, Image, ActivityIndicator, Alert, StatusBar, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Save, Check, X, RefreshCw, Trash2 } from 'lucide-react-native';
import { api, uploadImage } from '../../../lib/api';
import { RADIUS } from '../../../constants/theme';
import { AnimatedPressable } from '../../../components/AnimatedPressable';
import { useTheme } from '../../../context/ThemeContext';
import { useRefreshStore } from '../../../store/refreshStore';

export default function CategoryForm() {
  const { theme, isDark } = useTheme();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const isEditing = id !== 'new';
  const triggerCategoryRefresh = useRefreshStore(state => state.triggerCategoryRefresh);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [order, setOrder] = useState('0');
  
  // Existing remote image (from database)
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [existingImagePath, setExistingImagePath] = useState('');
  
  // Newly selected but unconfirmed image
  const [pendingImageFile, setPendingImageFile] = useState<any>(null);
  
  // Newly selected and confirmed image ready for upload
  const [confirmedImageFile, setConfirmedImageFile] = useState<any>(null);
  
  // Track if existing image was removed by user
  const [isExistingRemoved, setIsExistingRemoved] = useState(false);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  const inputStyle = {
    backgroundColor: theme.surfaceGlass,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: RADIUS.md,
    padding: 12,
    fontSize: 15,
    color: theme.textPrimary,
  };

  useEffect(() => {
    if (isEditing) {
      api.get(`/categories/${id}`)
        .then(res => {
          setName(res.data.name);
          setDescription(res.data.description || '');
          setIsActive(res.data.isActive ?? true);
          setOrder(res.data.order?.toString() || '0');
          setExistingImageUrl(res.data.imageUrl || '');
          setExistingImagePath(res.data.imagePath || '');
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [id, isEditing]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });
    if (!result.canceled) {
      // Put into pending state first
      setPendingImageFile(result.assets[0]);
    }
  };
  
  const confirmPendingImage = () => {
    setConfirmedImageFile(pendingImageFile);
    setPendingImageFile(null);
  };
  
  const cancelPendingImage = () => {
    setPendingImageFile(null);
  };
  
  const removeConfirmedImage = () => {
    Alert.alert('Remove Image', 'Are you sure you want to remove this image?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => setConfirmedImageFile(null) }
    ]);
  };
  
  const removeExistingImage = () => {
    Alert.alert('Remove Image', 'Are you sure you want to remove the currently saved image?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => setIsExistingRemoved(true) }
    ]);
  };

  const handleSave = async () => {
    if (!name.trim()) return Alert.alert('Error', 'Name is required');
    if (pendingImageFile) return Alert.alert('Notice', 'Please confirm the selected image before saving.');
    
    setSaving(true);
    try {
      let finalImageUrl = isExistingRemoved ? null : existingImageUrl;
      let finalImagePath = isExistingRemoved ? null : existingImagePath;
      
      if (confirmedImageFile) {
        // Use native fetch uploadImage function
        const uploadRes = await uploadImage('/images/category', confirmedImageFile.uri, 'category.jpg');
        finalImageUrl = uploadRes.url;
        finalImagePath = uploadRes.path;
      }
      
      const payload = { 
        name, 
        description, 
        isActive, 
        order: parseInt(order) || 0, 
        imageUrl: finalImageUrl, 
        imagePath: finalImagePath 
      };
      
      if (isEditing) {
        await api.patch(`/categories/${id}`, payload);
        Alert.alert('Success', 'Category updated successfully.');
      } else {
        await api.post('/categories', payload);
        Alert.alert('Success', 'Category added successfully.');
      }
      triggerCategoryRefresh();
      router.back();
    } catch (error: any) {
      console.error(error);
      Alert.alert('Upload Error', error.message || 'Failed to save category. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
      <ActivityIndicator size="large" color={theme.primary} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: theme.textPrimary, marginBottom: 24, letterSpacing: -0.3 }}>
            {isEditing ? 'Edit Category' : 'New Category'}
          </Text>

          {/* Image Section */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Category Image (16:9)</Text>
            
            {pendingImageFile ? (
              // Pending State
              <View style={{ width: '100%', aspectRatio: 16/9, borderRadius: RADIUS.md, overflow: 'hidden', backgroundColor: theme.surfaceGlass, borderWidth: 2, borderColor: theme.primary }}>
                <Image source={{ uri: pendingImageFile.uri }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
                <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.7)', padding: 10, justifyContent: 'space-around' }}>
                  <TouchableOpacity onPress={cancelPendingImage} style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Trash2 color="#ef4444" size={20} />
                    <Text style={{ color: '#ef4444', fontWeight: 'bold', marginLeft: 4 }}>Remove</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={pickImage} style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <RefreshCw color="#fff" size={20} />
                    <Text style={{ color: '#fff', fontWeight: 'bold', marginLeft: 4 }}>Replace</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={confirmPendingImage} style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Check color="#3b82f6" size={20} />
                    <Text style={{ color: '#3b82f6', fontWeight: 'bold', marginLeft: 4 }}>Confirm ✓</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : confirmedImageFile ? (
              // Confirmed State
              <View style={{ width: '100%', aspectRatio: 16/9, borderRadius: RADIUS.md, overflow: 'hidden', backgroundColor: theme.surfaceGlass, borderWidth: 1, borderColor: theme.border }}>
                <Image source={{ uri: confirmedImageFile.uri }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
                <View style={{ position: 'absolute', top: 8, right: 8, flexDirection: 'row' }}>
                  <TouchableOpacity onPress={pickImage} style={{ backgroundColor: 'rgba(0,0,0,0.6)', padding: 8, borderRadius: 20, marginRight: 8 }}>
                    <RefreshCw color="#fff" size={16} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={removeConfirmedImage} style={{ backgroundColor: 'rgba(239,68,68,0.9)', padding: 8, borderRadius: 20 }}>
                    <Trash2 color="#fff" size={16} />
                  </TouchableOpacity>
                </View>
                <View style={{ position: 'absolute', bottom: 8, left: 8, backgroundColor: 'rgba(34,197,94,0.9)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>✓ Ready for Upload</Text>
                </View>
              </View>
            ) : (!isExistingRemoved && existingImageUrl) ? (
              // Existing Remote Image State
              <View style={{ width: '100%', aspectRatio: 16/9, borderRadius: RADIUS.md, overflow: 'hidden', backgroundColor: theme.surfaceGlass, borderWidth: 1, borderColor: theme.border }}>
                <Image source={{ uri: existingImageUrl }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
                <View style={{ position: 'absolute', top: 8, right: 8, flexDirection: 'row' }}>
                  <TouchableOpacity onPress={pickImage} style={{ backgroundColor: 'rgba(0,0,0,0.6)', padding: 8, borderRadius: 20, marginRight: 8 }}>
                    <RefreshCw color="#fff" size={16} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={removeExistingImage} style={{ backgroundColor: 'rgba(239,68,68,0.9)', padding: 8, borderRadius: 20 }}>
                    <Trash2 color="#fff" size={16} />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              // Empty State
              <AnimatedPressable
                style={{ width: '100%', aspectRatio: 16/9, borderRadius: RADIUS.md, backgroundColor: theme.surfaceGlass, borderWidth: 1.5, borderColor: theme.border, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center' }}
                onPress={pickImage}
              >
                <Camera size={32} color={theme.textSecondary} />
                <Text style={{ color: theme.textSecondary, marginTop: 8, fontSize: 14, fontWeight: '600' }}>Select Image (16:9)</Text>
              </AnimatedPressable>
            )}
          </View>

          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Name *</Text>
            <TextInput style={inputStyle} value={name} onChangeText={setName} placeholder="e.g. Protein Bars" placeholderTextColor={theme.textTertiary} returnKeyType="next" />
          </View>

          <View style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Description</Text>
            <TextInput style={[inputStyle, { height: 100, textAlignVertical: 'top' }]} value={description} onChangeText={setDescription} placeholder="Brief description..." placeholderTextColor={theme.textTertiary} multiline />
          </View>

          <View style={{ flexDirection: 'row', marginBottom: 24 }}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Order</Text>
              <TextInput style={inputStyle} value={order} onChangeText={setOrder} keyboardType="numeric" placeholderTextColor={theme.textTertiary} returnKeyType="done" />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Status</Text>
              <AnimatedPressable
                style={{ padding: 12, borderRadius: RADIUS.md, alignItems: 'center', borderWidth: 1.5, borderColor: isActive ? theme.primary : theme.error, backgroundColor: isActive ? theme.primaryGlow : theme.errorGlass, height: 48, justifyContent: 'center' }}
                onPress={() => setIsActive(!isActive)}
              >
                <Text style={{ fontWeight: '700', color: isActive ? theme.primary : theme.error }}>{isActive ? '● Active' : '○ Inactive'}</Text>
              </AnimatedPressable>
            </View>
          </View>

          <AnimatedPressable
            style={{ backgroundColor: saving ? theme.textTertiary : theme.primary, flexDirection: 'row', padding: 16, borderRadius: RADIUS.lg, justifyContent: 'center', alignItems: 'center', shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 6 }}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? <ActivityIndicator color="#fff" /> : (
              <>
                <Save color="#fff" size={20} />
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16, marginLeft: 8 }}>Save Category</Text>
              </>
            )}
          </AnimatedPressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
