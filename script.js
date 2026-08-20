// ===== DOCUMENT READY =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🛡️ SheShield loaded successfully!');
    
    // Initialize navigation
    initNavigation();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Initialize animations
    initScrollAnimations();
    
    // Initialize contact form
    initContactForm();
});

// ===== 1. NAVIGATION SMOOTH SCROLLING =====
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Smooth scroll to target section
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ===== 2. MOBILE HAMBURGER MENU =====
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
}

// ===== 3. EMERGENCY SOS FUNCTION =====
let sosCountdown;

function triggerSOS() {
    console.log('🚨 SOS EMERGENCY TRIGGERED!');

    if (!navigator.geolocation) {
        alert("Location not supported");
        return;
    }

    navigator.geolocation.getCurrentPosition((pos) => {
        let lat = pos.coords.latitude;
        let lon = pos.coords.longitude;

        let message = `🚨 HELP! I am in danger!
https://maps.google.com/?q=${lat},${lon}`;

        if (contacts.length === 0) {
            alert("No contacts added");
            return;
        }

        // WhatsApp send
        contacts.forEach(num => {
            let url = `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
            window.open(url, "_blank");
        });

        // UI effects (tumhara existing)
        const modal = document.getElementById('sosModal');
        modal.style.display = 'flex';

        playEmergencySound();

        if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200, 100, 200, 100, 400]);
        }

        startSOSCountdown();
        startLiveTracking();

        alert("SOS sent with location!");
    });
}
function closeSOS() {
    const modal = document.getElementById('sosModal');
    modal.style.display = 'none';
    
    // Stop vibration and countdown
    if (navigator.vibrate) {
        navigator.vibrate(0);
    }
    clearInterval(sosCountdown);
    
    console.log('✅ SOS cancelled - User is safe');
}

function startSOSCountdown() {
    let timeLeft = 10;
    const countdownEl = document.getElementById('countdown');
    
    sosCountdown = setInterval(() => {
        timeLeft--;
        countdownEl.textContent = timeLeft;
        
        if (timeLeft <= 0) {
            clearInterval(sosCountdown);
            closeSOS();
        }
    }, 1000);
}

// ===== 4. EMERGENCY SOUND =====
function playEmergencySound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.5);
        
        gainNode.gain.setValueAtTime(0.4, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 1);
    } catch (e) {
        console.log('Sound not supported');
    }
}

// ===== 5. LIVE LOCATION FEATURE =====
let currentLocation = null;


function startLiveTracking() {

    function sendLocationToContacts() {
    if (!currentLocation) return;

    contacts.forEach(num => {
        let message = `🚨 LIVE LOCATION UPDATE 🚨
https://maps.google.com/?q=${currentLocation.latitude},${currentLocation.longitude}`;

        let url = `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
        window.open(url, "_blank");
    });
}
           
    setInterval(() => {
        navigator.geolocation.getCurrentPosition((pos) => {
            currentLocation = {
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude
            };

            console.log("📍 Live Update:", currentLocation);

            sendLocationToContacts(); // auto send
        });
    }, 5000);
}

function getCurrentLocation() {
    const btn = document.querySelector('.location-btn');
    const locationSection = document.getElementById('location-section');

    // ===== TRUSTED CONTACTS =====

    
    // Loading state
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Detecting...';
    btn.disabled = true;
    
    if (!navigator.geolocation) {
        showLocationError('Geolocation not supported by browser');
        return;
    }
    
    navigator.geolocation.getCurrentPosition(
        position => {
            currentLocation = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: Math.round(position.coords.accuracy),
                timestamp: new Date().toLocaleString()
            };
            
            updateLocationUI();
            locationSection.style.display = 'block';
            locationSection.scrollIntoView({ behavior: 'smooth' });
        },
        error => showLocationError(getLocationErrorMessage(error)),
        { 
            enableHighAccuracy: true, 
            timeout: 10000, 
            maximumAge: 30000 
        }
    );
}

function updateLocationUI() {
    const preview = document.getElementById('locationPreview');
    const googleMapsLink = `https://maps.google.com/?q=${currentLocation.latitude},${currentLocation.longitude}`;
    
    preview.innerHTML = `
        <div class="location-success">
            <i class="fas fa-check-circle" style="font-size: 4rem; color: #28a745;"></i>
            <h3>Location Captured Successfully!</h3>
            <div class="location-coords">
                <div><strong>Latitude:</strong> ${currentLocation.latitude.toFixed(6)}</div>
                <div><strong>Longitude:</strong> ${currentLocation.longitude.toFixed(6)}</div>
                <div><strong>Accuracy:</strong> ${currentLocation.accuracy}m</div>
                <div><strong>Time:</strong> ${currentLocation.timestamp}</div>
            </div>
            <a href="${googleMapsLink}" target="_blank" class="map-link">
                <i class="fas fa-map"></i> Open in Google Maps
            </a>
        </div>
    `;
    
    document.querySelector('.location-btn').innerHTML = '<i class="fas fa-map-marker-alt"></i> Location Shared!';
    document.querySelector('.location-btn').disabled = false;
}

function showLocationError(message) {
    document.getElementById('locationPreview').innerHTML = `
        <div class="location-error">
            <i class="fas fa-exclamation-triangle" style="font-size: 4rem; color: #dc3545;"></i>
            <h3>Location Error</h3>
            <p>${message}</p>
        </div>
    `;
    document.querySelector('.location-btn').innerHTML = '<i class="fas fa-map-marker-alt"></i> Try Again';
    document.querySelector('.location-btn').disabled = false;
}

function getLocationErrorMessage(error) {
    switch(error.code) {
        case error.PERMISSION_DENIED: return 'Location access denied. Please enable permissions.';
        case error.POSITION_UNAVAILABLE: return 'Location information unavailable.';
        case error.TIMEOUT: return 'Location request timed out. Try again.';
        default: return 'Unknown error occurred.';
    }
}

function copyLocation() {
    if (!currentLocation) {
        alert('No location data available');
        return;
    }
    
    const locationText = `My Location: https://maps.google.com/?q=${currentLocation.latitude},${currentLocation.longitude}`;
    
    navigator.clipboard.writeText(locationText).then(() => {
        showNotification('📋 Location copied to clipboard!');
    }).catch(() => {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = locationText;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showNotification('📋 Location copied!');
    });
}

function shareLocation() {
    if (!currentLocation) {
        alert('No location data available');
        return;
    }
    
    if (navigator.share) {
        navigator.share({
            title: 'My Emergency Location - SheShield',
            text: 'I need help! Here is my current location:',
            url: `https://maps.google.com/?q=${currentLocation.latitude},${currentLocation.longitude}`
        });
    } else {
        copyLocation();
    }
}

// ===== 6. CONTACT FORM =====
function initContactForm() {
    const form = document.getElementById('contactForm');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const message = document.getElementById('message').value;
        
        // Simulate form submission
        showNotification('📧 Thank you ' + name + '! Your message has been sent successfully.');
        
        // Reset form
        form.reset();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== 7. SCROLL ANIMATIONS =====
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all cards
    document.querySelectorAll('.helpline-card, .tip-card, .section').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(50px)';
        el.style.transition = 'all 0.6s ease';
        observer.observe(el);
    });
}

// ===== 8. NOTIFICATION SYSTEM =====
function showNotification(message) {
    // Create notification
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
}

// ===== 9. MODAL CLICK OUTSIDE =====
window.addEventListener('click', function(e) {
    const modal = document.getElementById('sosModal');
    if (e.target === modal) {
        closeSOS();
    }
});

// ===== 10. KEYBOARD SHORTCUTS =====
// Press 'S' for SOS (Emergency)
document.addEventListener('keydown', function(e) {
    if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        triggerSOS();
    }


// Press 'L' for Location
if (e.key === 'l' || e.key === 'L') {
    e.preventDefault();
    getCurrentLocation();
}
});

// ===== CSS FOR NOTIFICATION (DYNAMIC) =====
const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: -350px;
        background: linear-gradient(45deg, var(--primary-pink), var(--pink-dark));
        color: white;
        padding: 1rem 2rem;
        border-radius: 50px;
        box-shadow: var(--shadow);
        z-index: 3000;
        font-weight: 500;
        transition: all 0.3s ease;
    }
    .notification.show {
        right: 20px;
    }
`;
document.head.appendChild(notificationStyle);

console.log('🎉 SheShield - All features loaded! Press S for SOS, L for Location');


// ===== CONTACT SYSTEM =====

 let contacts = JSON.parse(localStorage.getItem("contacts")) || [];

function addContact() {
    let input = document.getElementById("contactInput");
    let number = input.value.trim();

    if (number === "") return alert("Enter number");

    contacts.push(number);
    localStorage.setItem("contacts", JSON.stringify(contacts));

    input.value = "";
    showContacts();
}

function showContacts() {
    let list = document.getElementById("contactList");
    list.innerHTML = "";

    contacts.forEach((num, i) => {
       list.innerHTML += `<li>
    <span>📱 ${num}</span>
    <button onclick="deleteContact(${i})">Delete</button>
</li>`;
    });
}

function deleteContact(i) {
    contacts.splice(i, 1);
    localStorage.setItem("contacts", JSON.stringify(contacts));
    showContacts();
}

document.addEventListener("DOMContentLoaded", showContacts);
// ================= DARK MODE =================

const darkBtn = document.getElementById("darkModeToggle");

darkBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    if(document.body.classList.contains("dark-mode")){
        darkBtn.innerHTML = "☀️";
    } else {
        darkBtn.innerHTML = "🌙";
    }
});


// ================= SIREN SOUND =================

function playSiren() {

    let audio = new Audio("https://www.soundjay.com/misc/sounds/siren.mp3");

    audio.play();

    setTimeout(() => {
        audio.pause();
    }, 5000);
}


// ================= UPDATE SOS =================

const oldTriggerSOS = triggerSOS;

triggerSOS = function(){

    playSiren();

    oldTriggerSOS();
}


// ================= SHAKE DETECTION =================

let lastX = 0;
let lastY = 0;
let lastZ = 0;

window.addEventListener("devicemotion", function(e){

    let acc = e.accelerationIncludingGravity;

    let deltaX = Math.abs(acc.x - lastX);
    let deltaY = Math.abs(acc.y - lastY);
    let deltaZ = Math.abs(acc.z - lastZ);

    if(deltaX + deltaY + deltaZ > 45){
        triggerSOS();
    }

    lastX = acc.x;
    lastY = acc.y;
    lastZ = acc.z;

});


// ================= VOICE SOS =================

const SpeechRecognition =
window.SpeechRecognition || window.webkitSpeechRecognition;

if(SpeechRecognition){

    const recognition = new SpeechRecognition();

    recognition.continuous = true;

    recognition.onresult = function(event){

        let transcript =
        event.results[event.results.length - 1][0].transcript.toLowerCase();

        console.log(transcript);

        if(
            transcript.includes("help me") ||
            transcript.includes("save me") ||
            transcript.includes("emergency")
        ){
            triggerSOS();
        }
    }

    recognition.start();
}


// ================= NEARBY POLICE =================

function openNearbyPolice(){

    window.open(
        "https://www.google.com/maps/search/police+station+near+me",
        "_blank"
    );
}


// ================= SAFE WALK MODE =================

function startSafeWalk(){

    let minutes = prompt("Enter safe walk time in minutes");

    if(!minutes) return;

    let seconds = minutes * 60;

    let timer = setInterval(() => {

        seconds--;

        console.log("Safe walk active");

        if(seconds <= 0){

            clearInterval(timer);

            let confirmSafe =
            confirm("Are you safe?");

            if(!confirmSafe){

                triggerSOS();
            }
        }

    },1000);

    alert("Safe Walk Mode Activated!");
}