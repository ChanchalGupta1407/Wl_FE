import { fetchBaseQuery } from "@reduxjs/toolkit/query";
import { baseUrl } from "./Constant";
import { handleTimeOut } from "./helperFunctions";

export const baseQueryWithAuth = async (args, api, extraOptions) => {
    const baseQuery = fetchBaseQuery({
      baseUrl,
      credentials: "include",
    });
  
    let result = await baseQuery(args, api, extraOptions);

  // Check for expired token error
  if (result.error?.data?.msg === "Token is not valid" && result.error?.data?.error === "jwt expired") {
    // Call refresh token API
    const refreshResult = await baseQuery(
      { url: "refresh_token", method: "GET" }, // Replace with your refresh token API endpoint
      api,
      extraOptions
    );

    if (refreshResult.data) {
      // Store the new token (assuming token is returned as refreshResult.data.token)
      // const newToken = refreshResult.data.token;
      // localStorage.setItem("accessToken", newToken); // Store token locally, or update your state management logic

      // Retry the original query with the new token
      result = await baseQuery(args, api, extraOptions);
    } else {
      // Handle refresh token failure
      // api.dispatch({ type: "auth/logout" }); // Example action to handle logout
      handleTimeOut();
      console.log("NO access token given");
    }
  }

  return result;
  };
