import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useAuth } from '../context/AuthContext';
import { getProperty, deleteProperty } from '../services/api';
import { getImageUrl } from '../utils/imageHelper';

const { width } = Dimensions.get('window');

const PropertyDetailScreen = ({ route, navigation }) => {
  const { propertyId } = route.params || {};
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageIndex, setImageIndex] = useState(0);
  const [mapError, setMapError] = useState(false);
  const { user, token, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!propertyId) {
      Alert.alert('Error', 'Property ID is missing', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
      setLoading(false);
      return;
    }
    fetchPropertyDetail();
  }, [propertyId]);

  const fetchPropertyDetail = async () => {
    try {
      console.log('📍 Fetching property details for:', propertyId);
      const response = await getProperty(propertyId);
      console.log('✅ Property response:', response);
      if (response.success) {
        setProperty(response.data.property);
        console.log('✅ Property loaded:', response.data.property.title);
      } else {
        console.log('⚠️ Property fetch failed:', response.message);
        Alert.alert('Error', 'Could not load property details');
        navigation.goBack();
      }
    } catch (error) {
      console.error('❌ Error fetching property:', error);
      console.error('Error details:', error.message);
      Alert.alert('Error', 'Could not load property details', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Property',
      'Are you sure you want to delete this property?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProperty(propertyId, token);
              Alert.alert('Success', 'Property deleted successfully');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Could not delete property');
            }
          },
        },
      ]
    );
  };

  const canManageProperty = () => {
    return user && (user.id === property?.owner?._id || user.role === 'admin');
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  if (!property) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Property not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Image Slider */}
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={(e) => {
          const x = e.nativeEvent.contentOffset.x;
          setImageIndex(Math.round(x / width));
        }}
        scrollEventThrottle={16}
      >
        {property.images && property.images.length > 0 ? (
          property.images.map((image, index) => (
            <Image
              key={index}
              source={{ uri: getImageUrl(image) }}
              style={styles.image}
            />
          ))
        ) : (
          <Image
            source={{ uri: 'https://via.placeholder.com/400x300?text=No+Image' }}
            style={styles.image}
          />
        )}
      </ScrollView>

      <View style={styles.imageIndicator}>
        {property.images?.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              imageIndex === index && styles.activeDot,
            ]}
          />
        ))}
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{property.title || 'Untitled Property'}</Text>
          {property.isAvailable !== undefined && (
            property.isAvailable ? (
              <View style={styles.availableBadge}>
                <Text style={styles.availableText}>Available</Text>
              </View>
            ) : (
              <View style={styles.unavailableBadge}>
                <Text style={styles.unavailableText}>Booked</Text>
              </View>
            )
          )}
        </View>

        {property.price !== undefined && (
          <Text style={styles.price}>${property.price}/night</Text>
        )}

        <View style={styles.infoRow}>
          <Text style={styles.infoItem}>
            🏠 {property.propertyType || 'Property'}
          </Text>
          {property.bedrooms && (
            <Text style={styles.infoItem}>🛏️ {property.bedrooms} Beds</Text>
          )}
          {property.bathrooms && (
            <Text style={styles.infoItem}>🚿 {property.bathrooms} Baths</Text>
          )}
        </View>

        {property.location && (
          <Text style={styles.location}>
            📍 {property.location.address || 'N/A'}
            {property.location.city ? `, ${property.location.city}` : ''}
            {property.location.country ? `, ${property.location.country}` : ''}
          </Text>
        )}

        {property.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{property.description}</Text>
          </View>
        )}

        {property.amenities && property.amenities.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Amenities</Text>
            <View style={styles.amenitiesContainer}>
              {property.amenities.map((amenity, index) => (
                <View key={index} style={styles.amenityTag}>
                  <Text style={styles.amenityText}>{amenity}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Map - Optional, may not work in all builds */}
        {property.location?.coordinates?.latitude && property.location?.coordinates?.longitude && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Location on Map</Text>
            {!mapError ? (
              <MapView
                style={styles.map}
                onError={(error) => {
                  console.error('❌ MapView Error:', error);
                  setMapError(true);
                }}
                initialRegion={{
                  latitude: property.location.coordinates.latitude,
                  longitude: property.location.coordinates.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
              >
                <Marker
                  coordinate={{
                    latitude: property.location.coordinates.latitude,
                    longitude: property.location.coordinates.longitude,
                  }}
                  title={property.title}
                />
              </MapView>
            ) : (
              <View style={[styles.map, styles.mapFallback]}>
                <Text style={styles.mapFallbackText}>📍 Map unavailable</Text>
                <Text style={styles.mapCoordinates}>
                  Lat: {property.location.coordinates.latitude?.toFixed(6) || 'N/A'}{'\n'}
                  Lng: {property.location.coordinates.longitude?.toFixed(6) || 'N/A'}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Owner Info */}
        {property.owner && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Owner</Text>
            <Text style={styles.ownerName}>{property.owner.name || 'Unknown'}</Text>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          {isAuthenticated && property.isAvailable && !canManageProperty() && (
            <TouchableOpacity
              style={styles.bookButton}
              onPress={() => {
                try {
                  console.log('📝 Navigating to Booking screen with propertyId:', property._id);
                  navigation.navigate('Booking', { propertyId: property._id });
                } catch (error) {
                  console.error('❌ Navigation to Booking failed:', error);
                  Alert.alert('Error', 'Could not open booking page');
                }
              }}
            >
              <Text style={styles.bookButtonText}>Book Now</Text>
            </TouchableOpacity>
          )}

          {canManageProperty() && (
            <>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => navigation.navigate('AddProperty', { property })}
              >
                <Text style={styles.editButtonText}>Edit Property</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                <Text style={styles.deleteButtonText}>Delete Property</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: width,
    height: 300,
    backgroundColor: '#e0e0e0',
  },
  imageIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#667eea',
  },
  content: {
    padding: 20,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  infoItem: {
    fontSize: 14,
    color: '#666',
    marginRight: 15,
    marginBottom: 5,
  },
  location: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  amenityTag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
  },
  amenityText: {
    fontSize: 14,
    color: '#666',
  },
  map: {
    width: '100%',
    height: 200,
    borderRadius: 10,
  },
  mapFallback: {
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  mapFallbackText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 10,
  },
  mapCoordinates: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  ownerName: {
    fontSize: 16,
    color: '#666',
  },
  availableBadge: {
    backgroundColor: '#4caf50',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 15,
  },
  availableText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  unavailableBadge: {
    backgroundColor: '#f44336',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 15,
  },
  unavailableText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  actionButtons: {
    marginTop: 20,
    marginBottom: 40,
  },
  bookButton: {
    backgroundColor: '#667eea',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  editButton: {
    backgroundColor: '#4caf50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#f44336',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 16,
    color: '#999',
  },
});

export default PropertyDetailScreen;

