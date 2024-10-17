import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const spaceTypeApi = createApi({
  reducerPath: "spaceTypes",
  baseQuery: fetchBaseQuery({ baseUrl: "http://localhost:3000/api" }),
  endpoints: (builder) => ({
    getSpaceMasterData: builder.query({
      query: () => "spacetypes",
    }),
    getSelectedSpaces: builder.query({
        query: (id) => `restaurants/${id}/spacetypes`,
      }),
  }),
});

export const {useGetSelectedSpacesQuery, useGetSpaceMasterDataQuery } = spaceTypeApi;
