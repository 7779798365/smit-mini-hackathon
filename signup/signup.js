// Signup functionality - Regular JavaScript (no ES6 modules)

const signupForm = document.getElementById('signupForm');
const signupError = document.getElementById('signupError');
const signupSuccess = document.getElementById('signupSuccess');

signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    signupError.style.display = 'none';
    signupSuccess.style.display = 'none';
    
    // Validate passwords match
    if (password !== confirmPassword) {
        signupError.textContent = 'Passwords do not match!';
        signupError.style.display = 'block';
        return;
    }
    
    // Validate password length
    if (password.length < 6) {
        signupError.textContent = 'Password must be at least 6 characters long.';
        signupError.style.display = 'block';
        return;
    }
    
    try {
        // Create user account
        const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Update profile with display name
        await firebase.auth().currentUser.updateProfile({
            displayName: fullName
        });
        
        // Store additional user data in Firestore
        await firebase.firestore().collection('users').doc(user.uid).set({
            fullName: fullName,
            email: email,
            phone: phone,
            createdAt: new Date().toISOString(),
            role: 'patient'
        });
        
        signupSuccess.textContent = 'Account created successfully! Redirecting to dashboard...';
        signupSuccess.style.display = 'block';
        
        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
            window.location.href = 'dashboard/dashboard.html';
        }, 2000);
        
    } catch (error) {
        console.error('Signup error:', error);
        signupError.textContent = getErrorMessage(error.code);
        signupError.style.display = 'block';
    }
});

function getErrorMessage(errorCode) {
    switch (errorCode) {
        case 'auth/email-already-in-use':
            return 'This email is already registered. Please login instead.';
        case 'auth/invalid-email':
            return 'Invalid email address.';
        case 'auth/operation-not-allowed':
            return 'Email/password accounts are not enabled. Please contact support.';
        case 'auth/weak-password':
            return 'Password is too weak. Please use a stronger password.';
        default:
            return 'Signup failed. Please try again later.';
    }
}
