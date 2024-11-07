import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseUrl } from "../../../utils/Constant";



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
