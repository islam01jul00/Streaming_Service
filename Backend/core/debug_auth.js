const axios = require("axios");

const API_URL = "http://localhost:8000";

async function testAuth() {
  try {
    // 1. Signup a new user
    const username = `user_${Date.now()}`;
    const email = `${username}@example.com`;
    const password = "password123";

    console.log("Attempting Signup...");
    try {
      await axios.post(`${API_URL}/auth/signup`, {
        username,
        email,
        password,
      });
      console.log("Signup successful");
    } catch (e) {
      if (e.response && e.response.status === 409) {
        console.log("User already exists, proceeding to login...");
      } else {
        throw e;
      }
    }

    // 2. Login
    console.log("Attempting Login...");
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email,
      password,
    });
    console.log("Login successful!", loginRes.data);

    if (!loginRes.data.token) {
      console.error("ERROR: No token received in login response!");
    }
  } catch (error) {
    console.error(
      "Test Failed:",
      error.response ? error.response.data : error.message,
    );
  }
}

testAuth();
