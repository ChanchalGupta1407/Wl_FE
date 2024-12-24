import { createApi} from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const spaceTypeApi = createApi({
  reducerPath: "spaceTypes",
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Spaces'],
  endpoints: (builder) => ({
    getSpaceMasterData: builder.query({
      query: () => "spacetypes",
      providesTags: ['Spaces'],
    }),
    getSelectedSpaces: builder.query({
      query: (id) => `restaurants/${id}/spacetypes`,
    }),
  }),
});

export const { useGetSelectedSpacesQuery, useGetSpaceMasterDataQuery } =
  spaceTypeApi;
