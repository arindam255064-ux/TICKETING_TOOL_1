import api from "./axios";
import axios from "./axios";
export const login = async (email, password) => {
  const response = await api.post("/auth/login", {
    email,
    password,
  });

  return response.data;
};



export async function getCurrentUser() {
  const { data } = await axios.get("/auth/me");
  return data;
}