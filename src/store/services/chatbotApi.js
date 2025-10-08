import { api } from "./api";

const injectedRtkApi = api.injectEndpoints({
  endpoints: (builder) => ({
    askChatbot: builder.mutation({
      query: ({ user_id, question }) => ({
        url: "https://chatbot.workleisure.in/workleisurechat",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: { user_id, question },
        credentials: "omit", 
      }),
    }),
    getQuestions: builder.query({
      query: () => ({
        url: "https://chatbot.workleisure.in/questions",
        method: "GET",
        credentials: "omit",
      }),
    }),
  }),
});

export const { useAskChatbotMutation, useGetQuestionsQuery } = injectedRtkApi;
