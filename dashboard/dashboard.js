// Dashboard functionality - Regular JavaScript (no ES6 modules)

let currentUser = null;
let allAppointments = [];

// Sample doctors data
const doctors = [
    { id: 1, name: 'Dr. Sarah Johnson', specialty: 'Cardiology', department: 'cardiology', experience: '15 years' },
    { id: 2, name: 'Dr. Michael Chen', specialty: 'Neurology', department: 'neurology', experience: '12 years' },
    { id: 3, name: 'Dr. Emily Rodriguez', specialty: 'Orthopedics', department: 'orthopedics', experience: '10 years' },
    { id: 4, name: 'Dr. James Wilson', specialty: 'Pediatrics', department: 'pediatrics', experience: '18 years' },
    { id: 5, name: 'Dr. Lisa Anderson', specialty: 'Dermatology', department: 'dermatology', experience: '8 years' },
];

// Check authentication
firebase.auth().onAuthStateChanged(async (user) => {
    if (user) {
        currentUser = user;
        document.getElementById('userName').textContent = user.displayName || 'User';
        await loadUserProfile();
        await loadAppointments();
        loadDoctors();
        // Initialize book appointment form after user is authenticated
        initializeBookAppointmentForm();
    } else {
        window.location.href = '../index.html';
    }
});

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', async () => {
    try {
        await firebase.auth().signOut();
        window.location.href = '../index.html';
    } catch (error) {
        console.error('Logout error:', error);
    }
});

// Navigation
const navItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');

navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const targetPage = item.getAttribute('data-page');
        
        // Update active nav item
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        // Show target page
        pages.forEach(page => page.classList.remove('active'));
        document.getElementById(`${targetPage}Page`).classList.add('active');
        
        // Refresh appointments when navigating to appointments page
        if (targetPage === 'appointments') {
            // Reload appointments from Firebase to ensure fresh data
            setTimeout(() => {
                loadAppointments();
                // Also ensure filter tab is reset to 'all'
                const filterTabs = document.querySelectorAll('.tab-btn');
                filterTabs.forEach(tab => {
                    if (tab.getAttribute('data-filter') === 'all') {
                        tab.classList.add('active');
                    } else {
                        tab.classList.remove('active');
                    }
                });
            }, 50);
        }
        
        // Refresh appointments when navigating to overview page
        if (targetPage === 'overview') {
            if (allAppointments.length > 0) {
                displayRecentAppointments();
            } else {
                // Reload if no appointments loaded yet
                loadAppointments();
            }
        }
    });
});

// Mobile menu toggle
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');

menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('active');
});

// Load user profile
async function loadUserProfile() {
    try {
        const userDoc = await firebase.firestore().collection('users').doc(currentUser.uid).get();
        if (userDoc.exists) {
            const userData = userDoc.data();
            document.getElementById('profileName').textContent = userData.fullName || currentUser.displayName;
            document.getElementById('profileEmail').textContent = userData.email || currentUser.email;
            document.getElementById('profilePhone').textContent = userData.phone || 'Not provided';
            
            const joinedDate = new Date(userData.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            document.getElementById('profileJoined').textContent = joinedDate;
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Load appointments
async function loadAppointments() {
    if (!currentUser) {
        console.error('No current user, cannot load appointments');
        return;
    }
    
    try {
        const querySnapshot = await firebase.firestore()
            .collection('appointments')
            .where('userId', '==', currentUser.uid)
            .orderBy('date', 'desc')
            .get();
        
        allAppointments = [];
        
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            allAppointments.push({
                id: doc.id,
                ...data
            });
        });
        
        console.log('Loaded appointments:', allAppointments.length);
        
        updateStats();
        displayRecentAppointments();
        
        // Check if we're currently on the appointments page
        const appointmentsPage = document.getElementById('appointmentsPage');
        if (appointmentsPage && appointmentsPage.classList.contains('active')) {
            displayAllAppointments('all');
        }
        
    } catch (error) {
        console.error('Error loading appointments:', error);
        // If orderBy fails, try without it (Firestore index might not be set)
        try {
            const querySnapshot = await firebase.firestore()
                .collection('appointments')
                .where('userId', '==', currentUser.uid)
                .get();
            
            allAppointments = [];
            
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                allAppointments.push({
                    id: doc.id,
                    ...data
                });
            });
            
            // Sort manually
            allAppointments.sort((a, b) => {
                const dateA = new Date(a.date || 0);
                const dateB = new Date(b.date || 0);
                return dateB - dateA;
            });
            
            console.log('Loaded appointments (fallback):', allAppointments.length);
            
            updateStats();
            displayRecentAppointments();
            
            // Check if we're currently on the appointments page
            const appointmentsPage = document.getElementById('appointmentsPage');
            if (appointmentsPage && appointmentsPage.classList.contains('active')) {
                displayAllAppointments('all');
            }
        } catch (err) {
            console.error('Error loading appointments (fallback):', err);
            allAppointments = [];
            updateStats();
            displayRecentAppointments();
        }
    }
}

// Update statistics
function updateStats() {
    const upcoming = allAppointments.filter(apt => apt.status === 'upcoming').length;
    const completed = allAppointments.filter(apt => apt.status === 'completed').length;
    const cancelled = allAppointments.filter(apt => apt.status === 'cancelled').length;
    
    document.getElementById('upcomingCount').textContent = upcoming;
    document.getElementById('completedCount').textContent = completed;
    document.getElementById('cancelledCount').textContent = cancelled;
}

// Display recent appointments
function displayRecentAppointments() {
    const recentList = document.getElementById('recentAppointmentsList');
    const recent = allAppointments.slice(0, 5);
    
    if (recent.length === 0) {
        recentList.innerHTML = '<p class="empty-state">No appointments yet</p>';
        return;
    }
    
    recentList.innerHTML = recent.map(apt => createAppointmentCard(apt)).join('');
    attachAppointmentActionHandlers();
}

// Display all appointments with filter
function displayAllAppointments(filter) {
    const allList = document.getElementById('allAppointmentsList');
    
    if (!allList) {
        console.error('allAppointmentsList element not found');
        return;
    }
    
    let filtered = allAppointments;
    
    if (filter !== 'all') {
        filtered = allAppointments.filter(apt => apt.status === filter);
    }
    
    if (filtered.length === 0) {
        allList.innerHTML = '<p class="empty-state">No appointments found</p>';
        return;
    }
    
    allList.innerHTML = filtered.map(apt => createAppointmentCard(apt)).join('');
    attachAppointmentActionHandlers();
}

// Create appointment card HTML
function createAppointmentCard(apt) {
    let dateStr = '';
    try {
        // Handle date - it might be a string (YYYY-MM-DD) or a Date object
        if (apt.date) {
            const dateObj = new Date(apt.date);
            if (!isNaN(dateObj.getTime())) {
                dateStr = dateObj.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                });
            } else {
                // If date parsing fails, just use the string
                dateStr = apt.date;
            }
        } else {
            dateStr = 'Date not set';
        }
    } catch (error) {
        console.error('Error formatting date:', error, apt);
        dateStr = apt.date || 'Date not set';
    }
    
    const status = apt.status || 'upcoming';
    const doctorName = apt.doctorName || 'Doctor not specified';
    const department = apt.department || 'Department not specified';
    const time = apt.time || 'Time not set';
    const reason = apt.reason || 'No reason provided';
    
    const canCancel = status === 'upcoming';

    return `
        <div class="appointment-card" data-testid="appointment-card-${apt.id}">
            <div class="appointment-info">
                <h3>${doctorName}</h3>
                <p><i class="fas fa-calendar"></i> ${dateStr} at ${time}</p>
                <p><i class="fas fa-building"></i> ${department}</p>
                <p><i class="fas fa-notes-medical"></i> ${reason}</p>
            </div>
            <div>
                <span class="appointment-status status-${status}" data-testid="appointment-status">${status}</span>
                ${canCancel ? `<button class="btn" data-action="cancel" data-id="${apt.id}">Cancel</button>` : ''}
            </div>
        </div>
    `;
}

// Filter tabs - initialize after DOM is ready
function initializeFilterTabs() {
    const filterTabs = document.querySelectorAll('.tab-btn');
    if (filterTabs.length === 0) {
        return; // Tabs not found yet
    }
    
    filterTabs.forEach(tab => {
        // Add event listener
        tab.addEventListener('click', function() {
            filterTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            const filter = this.getAttribute('data-filter');
            displayAllAppointments(filter);
        });
    });
}

// Initialize filter tabs when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeFilterTabs);
} else {
    initializeFilterTabs();
}

// Load doctors
function loadDoctors() {
    const doctorsList = document.getElementById('doctorsList');
    const doctorSelect = document.getElementById('doctorSelect');
    
    // Populate doctors grid
    doctorsList.innerHTML = doctors.map(doctor => `
        <div class="doctor-card" data-testid="doctor-card-${doctor.id}">
            <div class="doctor-avatar">
                <i class="fas fa-user-md"></i>
            </div>
            <h3>${doctor.name}</h3>
            <p>${doctor.specialty}</p>
            <p><i class="fas fa-graduation-cap"></i> ${doctor.experience} experience</p>
        </div>
    `).join('');
    
    // Populate doctor select dropdown
    doctors.forEach(doctor => {
        const option = document.createElement('option');
        option.value = doctor.name;
        option.textContent = `${doctor.name} - ${doctor.specialty}`;
        option.dataset.department = doctor.department;
        doctorSelect.appendChild(option);
    });
}

// Book appointment form handler - using a flag to prevent duplicate listeners
let bookFormInitialized = false;

function initializeBookAppointmentForm() {
    if (bookFormInitialized) {
        return; // Already initialized
    }
    
    // Set minimum date to today
    const dateInput = document.getElementById('appointmentDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }

    // Book appointment form
    const bookForm = document.getElementById('bookAppointmentForm');
    
    if (!bookForm) {
        // Form not found yet, try again later
        return;
    }

    // Mark as initialized to prevent duplicate listeners
    bookFormInitialized = true;

    // Attach event listener
    bookForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const errorMsg = document.getElementById('bookError');
        const successMsg = document.getElementById('bookSuccess');
        
        if (!currentUser) {
            if (errorMsg) {
                errorMsg.textContent = 'You must be logged in to book an appointment.';
                errorMsg.style.display = 'block';
            }
            return;
        }
        
        const doctorSelect = document.getElementById('doctorSelect');
        if (!doctorSelect || doctorSelect.selectedIndex === 0) {
            if (errorMsg) {
                errorMsg.textContent = 'Please select a doctor.';
                errorMsg.style.display = 'block';
            }
            return;
        }
        
        const selectedOption = doctorSelect.options[doctorSelect.selectedIndex];
        const doctorName = selectedOption.value;
        const department = document.getElementById('departmentSelect').value;
        const date = document.getElementById('appointmentDate').value;
        const time = document.getElementById('appointmentTime').value;
        const reason = document.getElementById('reason').value;
        
        // Validate inputs
        if (!doctorName || !department || !date || !time || !reason) {
            if (errorMsg) {
                errorMsg.textContent = 'Please fill in all fields.';
                errorMsg.style.display = 'block';
            }
            return;
        }
        
        if (successMsg) successMsg.style.display = 'none';
        if (errorMsg) errorMsg.style.display = 'none';
        
        try {
            await firebase.firestore().collection('appointments').add({
                userId: currentUser.uid,
                userName: currentUser.displayName || currentUser.email,
                doctorName: doctorName,
                department: department,
                date: date,
                time: time,
                reason: reason,
                status: 'upcoming',
                createdAt: new Date().toISOString()
            });
            
            if (successMsg) {
                successMsg.textContent = 'Appointment booked successfully!';
                successMsg.style.display = 'block';
            }
            
            bookForm.reset();
            
            // Reload appointments
            await loadAppointments();
            
            // Scroll to success message
            if (successMsg) {
                successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            
        } catch (error) {
            console.error('Error booking appointment:', error);
            if (errorMsg) {
                errorMsg.textContent = 'Failed to book appointment: ' + (error.message || 'Please try again.');
                errorMsg.style.display = 'block';
            }
        }
    });
}

// Initialize form when DOM is ready or when user is authenticated
function tryInitializeBookForm() {
    if (!bookFormInitialized) {
        initializeBookAppointmentForm();
    }
}

// Try to initialize immediately if DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryInitializeBookForm);
} else {
    tryInitializeBookForm();
}

// Appointment actions (Cancel)
let appointmentActionsInitialized = false;

function attachAppointmentActionHandlers() {
    if (appointmentActionsInitialized) return;
    const lists = [
        document.getElementById('allAppointmentsList'),
        document.getElementById('recentAppointmentsList')
    ];
    lists.forEach(list => {
        if (!list) return;
        list.addEventListener('click', async (e) => {
            const cancelBtn = e.target.closest('button[data-action="cancel"]');
            if (!cancelBtn) return;
            const aptId = cancelBtn.getAttribute('data-id');
            if (!aptId) return;
            if (!confirm('Cancel this appointment?')) return;
            const originalText = cancelBtn.textContent;
            cancelBtn.disabled = true;
            cancelBtn.textContent = 'Cancelling...';
            try {
                await firebase.firestore().collection('appointments').doc(aptId).update({ status: 'cancelled' });
                await loadAppointments();
                // Keep current filter if any
                const activeTab = document.querySelector('.tab-btn.active');
                const filter = activeTab ? activeTab.getAttribute('data-filter') : 'all';
                displayAllAppointments(filter);
            } catch (err) {
                console.error('Cancel failed', err);
                alert('Failed to cancel. Please try again.');
            } finally {
                cancelBtn.disabled = false;
                cancelBtn.textContent = originalText;
            }
        });
    });
    appointmentActionsInitialized = true;
}
