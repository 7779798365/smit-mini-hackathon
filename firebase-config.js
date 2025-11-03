// Firebase configuration - Using CDN compat SDK (works with file:// protocol)

const firebaseConfig = {
  apiKey: "AIzaSyAfQKV1QNovkOE6HrqmCoAU3W_7cC72lGE",
  authDomain: "health-checkup-be0d0.firebaseapp.com",
  projectId: "health-checkup-be0d0",
  storageBucket: "health-checkup-be0d0.firebasestorage.app",
  messagingSenderId: "714490452915",
  appId: "1:714490452915:web:a2e278dbc24838632d09c6",
  measurementId: "G-4KDB35EYH8"
};

// Initialize Firebase - will be available globally after Firebase SDK loads
function initializeFirebase() {
    if (typeof firebase !== 'undefined') {
        firebase.initializeApp(firebaseConfig);
        firebase.analytics();
    } else {
        console.error('Firebase SDK not loaded. Make sure Firebase scripts are included before this script.');
    }
}
