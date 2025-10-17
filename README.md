# Property Rental App 🏠

A full-stack mobile application for property rentals built with React Native (Expo) and Node.js.

## 📱 Features

### User Features
- **Authentication**: User registration and login with JWT
- **Property Browsing**: Search and filter properties
- **Property Details**: View detailed property information with image gallery
- **Booking System**: Book properties with date selection
- **My Bookings**: View and manage your bookings
- **My Properties**: List and manage your properties
- **Profile Management**: Update user profile

### Property Owner Features
- **List Properties**: Add new properties with images, location, amenities
- **Edit Properties**: Update existing property information
- **Delete Properties**: Remove property listings
- **Auto-Location**: Get current location and auto-fill address details
- **Property Analytics**: Track property views

### Admin Features
- **Property Management**: Full CRUD operations on all properties
- **User Management**: Manage all users
- **Booking Management**: View and manage all bookings

## 🛠️ Tech Stack

### Frontend
- **React Native** with Expo
- **React Navigation** for routing
- **Axios** for API calls
- **Expo Image Picker** for image selection
- **Expo Location** for GPS functionality
- **React Native Maps** for location display

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose
- **JWT** for authentication
- **Multer** for file uploads
- **Cloudinary** for image storage (optional)
- **bcryptjs** for password hashing

## 📂 Project Structure

```
Major Project/
├── frontend/               # React Native mobile app
│   ├── src/
│   │   ├── screens/       # App screens
│   │   ├── navigation/    # Navigation configuration
│   │   ├── context/       # React Context (Auth)
│   │   ├── services/      # API services
│   │   ├── config/        # Configuration files
│   │   └── utils/         # Utility functions
│   ├── assets/            # Images and icons
│   └── package.json
│
├── backend/               # Node.js API server
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Authentication middleware
│   ├── config/           # Database & Cloudinary config
│   ├── uploads/          # Local file uploads (if not using Cloudinary)
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Expo CLI (`npm install -g expo-cli`)
- Android/iOS device or emulator

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_name (optional)
CLOUDINARY_API_KEY=your_cloudinary_key (optional)
CLOUDINARY_API_SECRET=your_cloudinary_secret (optional)
USE_CLOUDINARY=false
```

4. Start the server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Update API configuration:
   - Edit `frontend/src/config/api.config.js`
   - Update `BASE_URL` with your backend URL
   - For physical devices, use your computer's local IP address

4. Get your computer's IP (for physical device testing):
```bash
# Run from project root
.\get-ip.ps1
```

5. Start the Expo app:
```bash
npx expo start
```

6. Scan QR code with:
   - **iOS**: Camera app
   - **Android**: Expo Go app

## 📱 Testing on Physical Device

1. Install **Expo Go** app from App Store (iOS) or Play Store (Android)
2. Connect your device to the same WiFi network as your computer
3. Run `.\get-ip.ps1` to get your IP address
4. Update `BASE_URL` in `frontend/src/config/api.config.js`
5. Scan QR code from Expo Dev Tools

## 🔑 Default Test Credentials

After setting up, you can register a new account or use test credentials (if seeded).

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Properties
- `GET /api/properties` - Get all properties (with filters)
- `GET /api/properties/:id` - Get single property
- `POST /api/properties` - Create property (auth required)
- `PUT /api/properties/:id` - Update property (auth required)
- `DELETE /api/properties/:id` - Delete property (auth required)
- `GET /api/properties/user/my-properties` - Get user's properties (auth required)

### Bookings
- `GET /api/bookings` - Get user's bookings (auth required)
- `POST /api/bookings` - Create booking (auth required)
- `PUT /api/bookings/:id` - Update booking (auth required)

## 🐛 Troubleshooting

### Backend Issues
- Ensure MongoDB is running
- Check `.env` file configuration
- Verify port 5000 is available

### Frontend Issues
- Clear Expo cache: `npx expo start -c`
- Ensure backend URL is correct in `api.config.js`
- Check that device and computer are on same WiFi

### Connection Issues
- Disable VPN
- Check firewall settings
- Use IP address instead of localhost for physical devices

## 🔄 Recent Updates

- ✅ Fixed crash issues with missing property data
- ✅ Added null checks for all property fields
- ✅ Fixed text visibility in light/dark mode
- ✅ Added placeholder colors for all text inputs
- ✅ Improved error handling throughout the app

## 📄 License

This project is for educational purposes.

## 👨‍💻 Author

Your Name

## 🙏 Acknowledgments

- React Native community
- Expo team
- MongoDB documentation

