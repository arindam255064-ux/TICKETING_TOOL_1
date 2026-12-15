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
export async function updateProfile(payload) {
  const { data } = await axios.put(
    "/auth/profile",
    payload
  );

  return data;
}
export async function changePassword(payload) {
  const { data } = await axios.put(
    "/auth/change-password",
    payload
  );

  return data;
}

export async function beginMfaEnrollment(mfaToken) {
  const { data } = await api.post(
    "/auth/mfa/enroll",
    {},
    {
      headers: {
        Authorization: `Bearer ${mfaToken}`,
      },
    }
  );

  return data;
}

export async function confirmMfaEnrollment(mfaToken, otp) {
  const { data } = await api.post(
    "/auth/mfa/confirm-enrollment",
    { otp },
    {
      headers: {
        Authorization: `Bearer ${mfaToken}`,
      },
    }
  );

  return data;
}

export async function verifyMfaLogin(mfaToken, otp) {
  const { data } = await api.post(
    "/auth/mfa/verify-login",
    { otp },
    {
      headers: {
        Authorization: `Bearer ${mfaToken}`,
      },
    }
  );

  return data;
}

export async function verifyRecoveryCode(mfaToken, recoveryCode) {
  const { data } = await api.post(
    "/auth/mfa/verify-login",
    { recoveryCode },
    {
      headers: {
        Authorization: `Bearer ${mfaToken}`,
      },
    }
  );

  return data;
}



export async function getMyPermissions() {
  const { data } = await api.get("/users/me/permissions");
  return data;
}
