import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const feedbackApi = createApi({
    reducerPath: 'feedback',
    baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:3000/api' }),
    endpoints: (builder) => ({
        getRestaurantFeedback: builder.query({
            query: (id) => `restaurant/${id}/feedback`,
        }),
    }),
    
})

export const { useGetRestaurantFeedbackQuery } = feedbackApi;
