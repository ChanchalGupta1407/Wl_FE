import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const entityApi = createApi({
  reducerPath: "entities",
  baseQuery: baseQueryWithAuth,
  tagTypes: ['ResProfile'],
  endpoints: (builder) => ({
    getEntitys: builder.query({
      query: () => "entities",
      providesTags:['ResProfile'],
    }),
    getEntityDetails: builder.query({
      query: (id) => `entity/${id}`,
    }),
    updateEntityDetails: builder.mutation({
      query: ( {entityID, body} ) => {
        return {
          url: `profile/${entityID}`,
          method: "PUT",
          body
        };
      },
      invalidatesTags:['ResProfile'],
    }),
    addEntity: builder.mutation({
      query: (formData) => ({
        url: "entities",
        method: "POST",
        body: formData,
      }),
      invalidatesTags:['ResProfile']
    }),
  }),
});

export const {
  useGetEntitysQuery,
  useGetEntityDetailsQuery,
  useUpdateEntityDetailsMutation,
  useAddEntityMutation
} = entityApi;