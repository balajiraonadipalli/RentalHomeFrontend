import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../context/AuthContext';
import { createProperty, updateProperty } from '../services/api';

const AddPropertyScreen = ({ route, navigation }) => {
  const { property } = route.params || {};
  const isEditing = !!property;

  const [title, setTitle] = useState(property?.title || '');
  const [description, setDescription] = useState(property?.description || '');
  const [price, setPrice] = useState(property?.price?.toString() || '');
  const [address, setAddress] = useState(property?.location?.address || '');
  const [city, setCity] = useState(property?.location?.city || '');
  const [country, setCountry] = useState(property?.location?.country || '');
  const [propertyType, setPropertyType] = useState(property?.propertyType || 'apartment');
  const [bedrooms, setBedrooms] = useState(property?.bedrooms?.toString() || '');
  const [bathrooms, setBathrooms] = useState(property?.bathrooms?.toString() || '');
  const [amenities, setAmenities] = useState(property?.amenities?.join(', ') || '');
  const [images, setImages] = useState([]);
  const [coordinates, setCoordinates] = useState(property?.location?.coordinates || null);
  const [loading, setLoading] = useState(false);

  const { token } = useAuth();

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant camera roll permissions');
      }

      const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
      if (locationStatus !== 'granted') {
        Alert.alert('Permission Required', 'Please grant location permissions');
      }
    }
  };

  const pickImages = async () => {
    console.log('📸 ========== PICKING IMAGES ==========');
    console.log('Current images count:', images.length);
    try {
      console.log('🖼️ Launching image picker...');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });
      console.log('📸 Picker result:', result);

      if (!result.canceled) {
        console.log('✅ Images selected:', result.assets.length);
        const newImages = result.assets.map((asset, idx) => {
          // Determine proper MIME type from file extension
          let mimeType = 'image/jpeg';
          if (asset.fileName) {
            const extension = asset.fileName.toLowerCase().split('.').pop();
            switch (extension) {
              case 'png':
                mimeType = 'image/png';
                break;
              case 'jpg':
              case 'jpeg':
                mimeType = 'image/jpeg';
                break;
              case 'gif':
                mimeType = 'image/gif';
                break;
              case 'webp':
                mimeType = 'image/webp';
                break;
              default:
                mimeType = 'image/jpeg';
            }
          } else if (asset.uri) {
            // Try to determine from URI
            const extension = asset.uri.toLowerCase().split('.').pop().split('?')[0];
            switch (extension) {
              case 'png':
                mimeType = 'image/png';
                break;
              case 'jpg':
              case 'jpeg':
                mimeType = 'image/jpeg';
                break;
              case 'gif':
                mimeType = 'image/gif';
                break;
              case 'webp':
                mimeType = 'image/webp';
                break;
              default:
                mimeType = 'image/jpeg';
            }
          }
          
          console.log(`  Image ${idx + 1}:`, {
            uri: asset.uri?.substring(0, 50) + '...',
            originalType: asset.type,
            detectedType: mimeType,
            fileName: asset.fileName,
            width: asset.width,
            height: asset.height,
          });
          
          return {
            uri: asset.uri,
            type: mimeType,
            fileName: asset.fileName || `property_${Date.now()}_${idx}.jpg`,
          };
        });
        setImages([...images, ...newImages]);
        console.log('✅ Total images now:', images.length + newImages.length);
      } else {
        console.log('❌ User canceled image picker');
      }
    } catch (error) {
      console.error('❌ Image picker error:', error);
      console.error('Error message:', error.message);
      Alert.alert('Error', 'Could not pick images');
    }
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const getCurrentLocation = async () => {
    try {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required');
        setLoading(false);
        return;
      }

      // Get current position
      console.log('📍 Getting current position...');
      const location = await Location.getCurrentPositionAsync({});
      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      setCoordinates(coords);
      console.log('✅ Coordinates:', coords);

      // Reverse geocode to get address details
      console.log('🔍 Reverse geocoding...');
      const geocode = await Location.reverseGeocodeAsync(coords);
      console.log('📋 Geocode result:', JSON.stringify(geocode, null, 2));
      
      if (geocode && geocode.length > 0) {
        const addressData = geocode[0];
        console.log('🏠 Address data:', addressData);
        
        // Build address string from available fields
        let streetAddress = '';
        
        // Try multiple field combinations for street address
        if (addressData.name) {
          streetAddress = addressData.name;
        } else if (addressData.street) {
          streetAddress = addressData.street;
          if (addressData.streetNumber) {
            streetAddress = `${addressData.streetNumber} ${streetAddress}`;
          }
        } else if (addressData.formattedAddress) {
          streetAddress = addressData.formattedAddress;
        }
        
        // Try multiple field combinations for city
        const cityName = addressData.city 
          || addressData.district 
          || addressData.subregion 
          || addressData.locality 
          || '';
        
        // Get country
        const countryName = addressData.country 
          || addressData.isoCountryCode 
          || '';
        
        // Set the fields directly
        if (streetAddress) {
          console.log('✏️ Setting address:', streetAddress);
          setAddress(streetAddress);
        }
        
        if (cityName) {
          console.log('✏️ Setting city:', cityName);
          setCity(cityName);
        }
        
        if (countryName) {
          console.log('✏️ Setting country:', countryName);
          setCountry(countryName);
        }
        
        // Small delay before showing alert to ensure UI updates
        setTimeout(() => {
        
          // Show detailed result
          const filledFields = [];
          if (streetAddress) filledFields.push('Address');
          if (cityName) filledFields.push('City');
          if (countryName) filledFields.push('Country');
          
          if (filledFields.length > 0) {
            Alert.alert(
              'Success ✓', 
              `Location captured!\n\nAuto-filled: ${filledFields.join(', ')}\n\nPlease scroll down to verify the address details.`,
              [{ text: 'OK' }]
            );
          } else {
            Alert.alert(
              'Partial Success',
              'Location coordinates captured, but address details could not be determined.\n\nPlease enter address manually.',
              [{ text: 'OK' }]
            );
          }
        }, 100);
      } else {
        console.log('❌ No geocode results');
        Alert.alert('Success', 'Location coordinates captured.\n\nPlease enter address manually.');
      }
      
      setLoading(false);
    } catch (error) {
      console.error('❌ Location error:', error);
      console.error('Error details:', error.message);
      setLoading(false);
      Alert.alert('Error', `Could not get location:\n${error.message}`);
    }
  };

  const handleSubmit = async () => {
    console.log('🚀 ========== STARTING PROPERTY SUBMISSION ==========');
    console.log('📝 Form Data:');
    console.log('  - Title:', title);
    console.log('  - Description:', description);
    console.log('  - Price:', price);
    console.log('  - Address:', address);
    console.log('  - City:', city);
    console.log('  - Country:', country);
    console.log('  - Property Type:', propertyType);
    console.log('  - Bedrooms:', bedrooms);
    console.log('  - Bathrooms:', bathrooms);
    console.log('  - Amenities:', amenities);
    console.log('  - Coordinates:', coordinates);
    console.log('  - Images count:', images.length);
    console.log('  - Is Editing:', isEditing);

    // Validation
    console.log('🔍 Validating required fields...');
    if (!title || !description || !price || !address || !city || !country) {
      console.log('❌ Validation Failed - Missing required fields:');
      console.log('  - Title:', !title ? 'MISSING' : 'OK');
      console.log('  - Description:', !description ? 'MISSING' : 'OK');
      console.log('  - Price:', !price ? 'MISSING' : 'OK');
      console.log('  - Address:', !address ? 'MISSING' : 'OK');
      console.log('  - City:', !city ? 'MISSING' : 'OK');
      console.log('  - Country:', !country ? 'MISSING' : 'OK');
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    console.log('✅ All required fields present');

    if (!isEditing && images.length === 0) {
      console.log('❌ Validation Failed - No images added');
      Alert.alert('Error', 'Please add at least one image');
      return;
    }
    console.log('✅ Images validated');

    setLoading(true);
    console.log('⏳ Loading state set to true');

    try {
      console.log('📦 Building property data object...');
      const propertyData = {
        title,
        description,
        price: parseFloat(price),
        location: {
          address,
          city,
          country,
          coordinates: coordinates || undefined,
        },
        propertyType,
        bedrooms: bedrooms ? parseInt(bedrooms) : undefined,
        bathrooms: bathrooms ? parseInt(bathrooms) : undefined,
        amenities: amenities ? amenities.split(',').map(a => a.trim()) : [],
      };
      console.log('📦 Property data:', JSON.stringify(propertyData, null, 2));

      let response;
      if (isEditing) {
        console.log('🔄 Updating existing property...');
        propertyData.newImages = images;
        console.log('📸 New images:', images.length);
        response = await updateProperty(property._id, propertyData, token);
      } else {
        console.log('➕ Creating new property...');
        propertyData.images = images;
        console.log('📸 Images to upload:', images.length);
        images.forEach((img, idx) => {
          console.log(`  Image ${idx + 1}:`, {
            uri: img.uri?.substring(0, 50) + '...',
            type: img.type,
            fileName: img.fileName
          });
        });
        console.log('🔑 Token present:', !!token);
        console.log('🔑 Token preview:', token ? token.substring(0, 20) + '...' : 'NO TOKEN');
        
        console.log('📡 Calling createProperty API...');
        response = await createProperty(propertyData, token);
        console.log('📡 API Response received:', JSON.stringify(response, null, 2));
      }

      console.log('✅ Response success:', response.success);
      if (response.success) {
        console.log('🎉 Property created/updated successfully!');
        Alert.alert(
          'Success',
          `Property ${isEditing ? 'updated' : 'created'} successfully`,
          [
            {
              text: 'OK',
              onPress: () => {
                console.log('👈 Navigating back...');
                navigation.goBack();
              },
            },
          ]
        );
      } else {
        console.log('⚠️ Response success is false:', response.message);
        Alert.alert('Error', response.message || 'Operation failed');
      }
    } catch (error) {
      console.error('❌ ========== ERROR OCCURRED ==========');
      console.error('Error object:', error);
      console.error('Error message:', error.message);
      console.error('Error response:', error.response);
      console.error('Error response data:', error.response?.data);
      console.error('Error response status:', error.response?.status);
      console.error('Error code:', error.code);
      
      let errorMessage = `Could not ${isEditing ? 'update' : 'create'} property`;
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      console.error('📢 Showing error to user:', errorMessage);
      Alert.alert('Error', errorMessage);
    } finally {
      console.log('🏁 Setting loading to false');
      setLoading(false);
      console.log('🏁 ========== SUBMISSION PROCESS ENDED ==========');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>
          {isEditing ? 'Edit Property' : 'Add New Property'}
        </Text>

        <View style={styles.section}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter property title"
            placeholderTextColor="#999"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your property"
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Price per Night ($) *</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            placeholderTextColor="#999"
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Property Type</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={propertyType}
              onValueChange={setPropertyType}
              style={styles.picker}
            >
              <Picker.Item label="Apartment" value="apartment" />
              <Picker.Item label="House" value="house" />
              <Picker.Item label="Villa" value="villa" />
              <Picker.Item label="Condo" value="condo" />
              <Picker.Item label="Studio" value="studio" />
              <Picker.Item label="Other" value="other" />
            </Picker>
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.section, styles.halfWidth]}>
            <Text style={styles.label}>Bedrooms</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              placeholderTextColor="#999"
              value={bedrooms}
              onChangeText={setBedrooms}
              keyboardType="number-pad"
            />
          </View>

          <View style={[styles.section, styles.halfWidth]}>
            <Text style={styles.label}>Bathrooms</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              placeholderTextColor="#999"
              value={bathrooms}
              onChangeText={setBathrooms}
              keyboardType="number-pad"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>📍 Location Information</Text>
          <Text style={styles.label}>Auto-Fill Location (Recommended)</Text>
          <TouchableOpacity
            style={[styles.locationButton, loading && styles.locationButtonDisabled]}
            onPress={getCurrentLocation}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.locationButtonText}>
                {coordinates ? '✓ Location Captured - Tap to Update' : '📍 Get My Location & Auto-Fill Address'}
              </Text>
            )}
          </TouchableOpacity>
          {coordinates && (
            <Text style={styles.coordinatesText}>
              📍 Coordinates: {coordinates.latitude.toFixed(6)}, {coordinates.longitude.toFixed(6)}
            </Text>
          )}
          <Text style={styles.helperText}>
            Tap button above to automatically fill address, city, and country fields
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Address *</Text>
          <TextInput
            style={styles.input}
            placeholder="Street address (tap location button above to auto-fill)"
            placeholderTextColor="#999"
            value={address}
            onChangeText={setAddress}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>City *</Text>
          <TextInput
            style={styles.input}
            placeholder="City (tap location button above to auto-fill)"
            placeholderTextColor="#999"
            value={city}
            onChangeText={setCity}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Country *</Text>
          <TextInput
            style={styles.input}
            placeholder="Country (tap location button above to auto-fill)"
            placeholderTextColor="#999"
            value={country}
            onChangeText={setCountry}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Amenities (comma separated)</Text>
          <TextInput
            style={styles.input}
            placeholder="WiFi, Parking, Pool, etc."
            placeholderTextColor="#999"
            value={amenities}
            onChangeText={setAmenities}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Images {!isEditing && '*'}</Text>
          <TouchableOpacity style={styles.imageButton} onPress={pickImages}>
            <Text style={styles.imageButtonText}>+ Add Images</Text>
          </TouchableOpacity>

          {images.length > 0 && (
            <ScrollView horizontal style={styles.imagePreviewContainer}>
              {images.map((image, index) => (
                <View key={index} style={styles.imagePreview}>
                  <Image source={{ uri: image.uri }} style={styles.previewImage} />
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeImage(index)}
                  >
                    <Text style={styles.removeButtonText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>
              {isEditing ? 'Update Property' : 'Create Property'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    marginTop: 10,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 15,
    marginTop: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  helperText: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    fontStyle: 'italic',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  locationButton: {
    backgroundColor: '#667eea',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  locationButtonDisabled: {
    backgroundColor: '#999',
  },
  locationButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  coordinatesText: {
    marginTop: 10,
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  imageButton: {
    backgroundColor: '#4caf50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  imageButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  imagePreviewContainer: {
    marginTop: 15,
  },
  imagePreview: {
    marginRight: 10,
    position: 'relative',
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
  },
  removeButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#f44336',
    width: 25,
    height: 25,
    borderRadius: 12.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#667eea',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  submitButtonDisabled: {
    backgroundColor: '#999',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default AddPropertyScreen;

