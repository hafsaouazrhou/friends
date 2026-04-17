import { post } from "../apiClient";

export const registerPushToken = async (token) => {
  return post("/notifications/push-token", { token });
};

