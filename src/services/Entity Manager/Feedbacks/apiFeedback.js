import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseUrl } from "../../../utils/Constant";



export const feedbackApi = createApi({
    reducerPath: 'feedback',
    baseQuery: fetchBaseQuery({ baseUrl:baseUrl }),
    endpoints: (builder) => ({
        getEntityFeedback: builder.query({
            query: (id) => `entity/${id}/feedback`,
        }),
    }),
    
})

export const { useGetEntityFeedbackQuery } = feedbackApi;
