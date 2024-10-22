import { createSlice } from "@reduxjs/toolkit";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const initialState = {
    users: [],
    searchValue: "",
}
const userSlice = createSlice({
    name:'user',
    initialState,
    reducers:{

    }
})

export default userSlice.reducer;

export const usersApi = createApi({
    reducerPath: 'users',
    baseQuery: fetchBaseQuery({baseUrl:"https://dummyjson.com"}),
    endpoints:(builder) => ({
        getUsers: builder.query({
         query:({limit = 10, skip = 0})=>`users?limit=${limit}&skip=${skip}`,
        
        }),
        getUserById: builder.query({
         query:(id)=>`users/${id}`
        })
    })
})

export const {useGetUsersQuery, useGetUserByIdQuery, use} = usersApi;


