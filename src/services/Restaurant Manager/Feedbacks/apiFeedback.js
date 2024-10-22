import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl='https://restaurant-be.workleisure.in';
// const baseUrl='http://localhost:3000/api';

export const feedbackApi = createApi({
    reducerPath: 'feedback',
    baseQuery: fetchBaseQuery({ baseUrl:baseUrl }),
    endpoints: (builder) => ({
        getRestaurantFeedback: builder.query({
            query: (id) => `restaurant/${id}/feedback`,
        }),
    }),
    
})

export const { useGetRestaurantFeedbackQuery } = feedbackApi;
