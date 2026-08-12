// src/services/api.js
import axios from 'axios';

const api = axios.create({
    // Point this to your Node.js server
    baseURL: 'http://localhost:5000/api',

    // THIS IS CRITICAL: It forces Axios to send your HTTP-Only cookies with every request
    withCredentials: true
});

// Optional: Add an interceptor to handle 401 Unauthorized errors globally 
// (e.g., if the refresh token expires, redirect them to login)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            console.error("Session expired or unauthorized");
            // Logic to clear user context and redirect to login goes here
        }
        return Promise.reject(error);
    }
);

export default api;