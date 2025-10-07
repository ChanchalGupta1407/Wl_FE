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
        credentials: "omit", // Add this line
      }),
    }),
  }),
});

export const { useAskChatbotMutation } = injectedRtkApi;
