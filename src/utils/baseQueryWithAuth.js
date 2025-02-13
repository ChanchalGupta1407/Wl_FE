import { fetchBaseQuery } from "@reduxjs/toolkit/query";
import { baseUrl } from "./Constant";
import { handleTimeOut } from "./helperFunctions";

export const baseQueryWithAuth = async (args, api, extraOptions) => {
  const baseQuery = fetchBaseQuery({
    baseUrl,
    credentials: "include",
    prepareHeaders: (headers) => {
      const accessToken = localStorage.getItem("access_token");
      const refreshToken = localStorage.getItem("refresh_token");

      if (accessToken) {
        headers.set("Authorization", `Bearer ${accessToken}`);
        headers.set("refresh-token", refreshToken);
      }
      return headers;
    },
  });

  let result;
  try {
    result = await baseQuery(args, api, extraOptions);
  } catch (error) {
    console.error("Fetch error:", error);
    return { error: { status: "FETCH_ERROR", error: error.message } };
  }

  // Check for expired token error
  if (result.error?.data?.msg === "Token is not valid" && result.error?.data?.error === "jwt expired") {
    // Call refresh token API
    const refreshResult = await baseQuery(
      { url: "refresh_token", method: "GET" }, 
      api,
      extraOptions
    );

    if (refreshResult.data) {
      const newToken = refreshResult.data.accessToken;
      localStorage.setItem("access_token", newToken); 

      // Retry the original query with the new token
      result = await baseQuery(args, api, extraOptions);
    } else if (refreshResult.error) {
      // Handle refresh token failure
      handleTimeOut();
      console.log("NO access token given");
    }
  }

  return result;
};