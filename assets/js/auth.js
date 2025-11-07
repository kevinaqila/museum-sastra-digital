import { auth } from './firebase-config.js';
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";

const loginContainer = document.getElementById('login-container');
const adminDashboard = document.getElementById('admin-dashboard');
const loginForm = document.getElementById('login-form');
const loginEmail = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');
const loginError = document.getElementById('login-error');
const logoutButton = document.getElementById('logout-button');

onAuthStateChanged(auth, (user) => {
    if (user) {
        loginContainer.classList.add('d-none');
        adminDashboard.classList.remove('d-none');
        
        const dashboardTab = document.querySelector('#adminTabDesktop [data-bs-target="#dashboard-tab-pane"]');
        const dashboardTabMobile = document.querySelector('#adminTabMobile [data-bs-target="#dashboard-tab-pane"]');
        
        if (dashboardTab) {
            const tab = new bootstrap.Tab(dashboardTab);
            tab.show();
        }
        if (dashboardTabMobile) {
            const tab = new bootstrap.Tab(dashboardTabMobile);
            tab.show();
        }
    } else {
        loginContainer.classList.remove('d-none');
        adminDashboard.classList.add('d-none');
        
        loginEmail.value = '';
        loginPassword.value = '';
        loginError.classList.add('d-none');
    }
});

loginForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const email = loginEmail.value;
    const password = loginPassword.value;

    loginError.classList.add('d-none');

    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
        })
        .catch((error) => {

            loginError.classList.remove('d-none');

            if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
                loginError.textContent = 'Email atau Password salah. Coba lagi.';
            } else {
                loginError.textContent = 'Terjadi error: ' + error.message;
            }
        });
});

logoutButton.addEventListener('click', () => {
    signOut(auth)
        .then(() => {
        })
        .catch((error) => {
            alert('Gagal logout, silakan coba lagi.');
        });
});