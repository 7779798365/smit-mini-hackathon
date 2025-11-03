# Hospital Appointment Portal

A Firebase-based hospital appointment management system with user authentication and appointment booking features.

## 🚀 Quick Start

### Option 1: Using Python (Recommended)
If you have Python installed:
```bash
# Navigate to project directory
cd "C:\smit mini hackathon"

# For Python 3
python -m http.server 8000

# For Python 2 (if Python 3 not available)
python -m SimpleHTTPServer 8000
```
Then open: `http://localhost:8000/index.html`

### Option 2: Using Node.js
If you have Node.js installed:
```bash
# Install http-server globally (one time only)
npm install -g http-server

# Navigate to project directory
cd "C:\smit mini hackathon"

# Start server
http-server -p 8000
```
Then open: `http://localhost:8000/index.html`

### Option 3: Using VS Code Live Server Extension
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

### Option 4: Using PHP
If you have PHP installed:
```bash
cd "C:\smit mini hackathon"
php -S localhost:8000
```
Then open: `http://localhost:8000/index.html`

## ⚠️ Important Notes

**Why do I need a web server?**
- ES6 modules (`import`/`export`) require HTTP/HTTPS protocol
- Opening HTML files directly (`file://`) triggers CORS security restrictions
- Modern web development requires a local server for security and module loading

## 📁 Project Structure

```
├── index.html              # Login page
├── firebase-config.js     # Firebase configuration
├── styles.css             # Global styles
├── login/
│   └── login.js          # Login functionality
├── signup/
│   ├── signup.html       # Signup page
│   └── signup.js         # Signup functionality
└── dashboard/
    ├── dashboard.html    # Dashboard page
    └── dashboard.js      # Dashboard functionality
```

## 🔧 Features

- User authentication (Login/Signup)
- Firebase Authentication integration
- Firestore database for data storage
- Appointment booking system
- Dashboard with statistics
- Responsive design

## 📝 Setup

1. Make sure Firebase is configured in `firebase-config.js`
2. Start a local web server (see options above)
3. Open the application in your browser via `http://localhost:8000/index.html`

