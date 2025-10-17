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
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../context/AuthContext';
import { createBooking, getProperty } from '../services/api';
import { getImageUrl } from '../utils/imageHelper';

const BookingScreen = ({ route, navigation }) => {
  const { propertyId } = route.params || {};
  const { token } = useAuth();
  const [property, setProperty] = useState(null);
  const [propertyLoading, setPropertyLoading] = useState(true);

  const [checkIn, setCheckIn] = useState(new Date());
  const [checkOut, setCheckOut] = useState(new Date(Date.now() + 86400000)); // Next day
  const [guests, setGuests] = useState('1');
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCheckInPicker, setShowCheckInPicker] = useState(false);
  const [showCheckOutPicker, setShowCheckOutPicker] = useState(false);

  useEffect(() => {
    if (!propertyId) {
      Alert.alert('Error', 'Property ID is missing', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
      setPropertyLoading(false);
      return;
    }
    fetchProperty();
  }, [propertyId]);

  const fetchProperty = async () => {
    try {
      console.log('🏠 Fetching property for booking:', propertyId);
      const response = await getProperty(propertyId);
      if (response.success) {
        setProperty(response.data.property);
        console.log('✅ Property loaded for booking');
      } else {
        Alert.alert('Error', 'Could not load property', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      console.error('❌ Error loading property:', error);
      Alert.alert('Error', 'Could not load property details', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } finally {
      setPropertyLoading(false);
    }
  };

  const calculateTotalPrice = () => {
    if (!property || !property.price) return 0;
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights * property.price : 0;
  };

  const handleCheckInChange = (event, selectedDate) => {
    setShowCheckInPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setCheckIn(selectedDate);
      // Auto adjust checkout if it's before checkin
      if (selectedDate >= checkOut) {
        setCheckOut(new Date(selectedDate.getTime() + 86400000));
      }
    }
  };

  const handleCheckOutChange = (event, selectedDate) => {
    setShowCheckOutPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setCheckOut(selectedDate);
    }
  };

  const handleBooking = async () => {
    // Validation
    if (!property || !property._id) {
      Alert.alert('Error', 'Property information is incomplete');
      return;
    }

    if (!guests || parseInt(guests) < 1) {
      Alert.alert('Error', 'Please enter a valid number of guests');
      return;
    }

    if (checkOut <= checkIn) {
      Alert.alert('Error', 'Check-out date must be after check-in date');
      return;
    }

    setLoading(true);

    try {
      const bookingData = {
        property: property._id,
        checkIn: checkIn.toISOString(),
        checkOut: checkOut.toISOString(),
        guests: parseInt(guests),
        specialRequests: specialRequests || undefined,
      };

      const response = await createBooking(bookingData, token);

      if (response.success) {
        Alert.alert(
          'Booking Successful!',
          'Your booking has been confirmed. You will receive a confirmation email shortly.',
          [
            {
              text: 'View Bookings',
              onPress: () => navigation.navigate('MyBookings'),
            },
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert(
        'Booking Failed',
        error.response?.data?.message || 'Could not create booking. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
  const totalPrice = calculateTotalPrice();

  if (propertyLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={{ marginTop: 10, color: '#999' }}>Loading property details...</Text>
      </View>
    );
  }

  if (!property) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ fontSize: 16, color: '#999' }}>Property not available</Text>
        <TouchableOpacity
          style={styles.submitButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.submitButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Property Info */}
        <View style={styles.propertyCard}>
          <Image
            source={{ uri: getImageUrl(property.images?.[0]) }}
            style={styles.propertyImage}
          />
          <View style={styles.propertyInfo}>
            <Text style={styles.propertyTitle} numberOfLines={2}>
              {property.title || 'Untitled Property'}
            </Text>
            {property.location && (
              <Text style={styles.propertyLocation}>
                📍 {property.location.city || 'Unknown'}, {property.location.country || 'Unknown'}
              </Text>
            )}
            <Text style={styles.propertyPrice}>${property.price || 0}/night</Text>
          </View>
        </View>

        <Text style={styles.header}>Booking Details</Text>

        {/* Check-in Date */}
        <View style={styles.section}>
          <Text style={styles.label}>Check-in Date</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowCheckInPicker(true)}
          >
            <Text style={styles.dateButtonText}>
              {checkIn.toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </TouchableOpacity>
          {showCheckInPicker && (
            <DateTimePicker
              value={checkIn}
              mode="date"
              minimumDate={new Date()}
              onChange={handleCheckInChange}
            />
          )}
        </View>

        {/* Check-out Date */}
        <View style={styles.section}>
          <Text style={styles.label}>Check-out Date</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowCheckOutPicker(true)}
          >
            <Text style={styles.dateButtonText}>
              {checkOut.toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </TouchableOpacity>
          {showCheckOutPicker && (
            <DateTimePicker
              value={checkOut}
              mode="date"
              minimumDate={new Date(checkIn.getTime() + 86400000)}
              onChange={handleCheckOutChange}
            />
          )}
        </View>

        {/* Number of Guests */}
        <View style={styles.section}>
          <Text style={styles.label}>Number of Guests</Text>
          <TextInput
            style={styles.input}
            placeholder="1"
            placeholderTextColor="#999"
            value={guests}
            onChangeText={setGuests}
            keyboardType="number-pad"
          />
        </View>

        {/* Special Requests */}
        <View style={styles.section}>
          <Text style={styles.label}>Special Requests (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Any special requests or requirements?"
            placeholderTextColor="#999"
            value={specialRequests}
            onChangeText={setSpecialRequests}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Price Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Price Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              ${property.price || 0} × {nights} {nights === 1 ? 'night' : 'nights'}
            </Text>
            <Text style={styles.summaryValue}>${totalPrice.toFixed(2)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryTotalLabel}>Total</Text>
            <Text style={styles.summaryTotalValue}>${totalPrice.toFixed(2)}</Text>
          </View>
        </View>

        {/* Confirm Button */}
        <TouchableOpacity
          style={[styles.bookButton, loading && styles.bookButtonDisabled]}
          onPress={handleBooking}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.bookButtonText}>Confirm Booking</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  propertyCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  propertyImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#e0e0e0',
  },
  propertyInfo: {
    padding: 15,
  },
  propertyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  propertyLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  propertyPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#667eea',
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  dateButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dateButtonText: {
    fontSize: 16,
    color: '#333',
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
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 16,
    color: '#666',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 10,
  },
  summaryTotalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  summaryTotalValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#667eea',
  },
  bookButton: {
    backgroundColor: '#667eea',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 40,
  },
  bookButtonDisabled: {
    backgroundColor: '#999',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default BookingScreen;

