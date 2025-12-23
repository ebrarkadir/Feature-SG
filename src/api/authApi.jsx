const API_BASE_URL = "http://localhost:5190/api";

export async function loginRequest(username, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: username,
      password: password,
    }),
  });

  if (!response.ok) {
    throw new Error("Login failed");
  }

  return await response.json();
}
