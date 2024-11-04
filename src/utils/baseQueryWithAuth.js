import { fetchBaseQuery } from "@reduxjs/toolkit/query";
import { baseUrl } from "./Constant";

export const baseQueryWithAuth = async (args, api, extraOptions) => {
    const baseQuery = fetchBaseQuery({
      baseUrl,
      prepareHeaders: (headers) => {
        const token = localStorage.getItem("token");
  
        if (token) {
          headers.set("Authorization", `Bearer ${token}`);
        }
        return headers;
      },
    });
  
    return baseQuery(args, api, extraOptions);
  };
  