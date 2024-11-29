import { createApi} from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../../utils/baseQueryWithAuth';

export const referralTableActionsApi = createApi({
  reducerPath: 'referralTableActionsapi',
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    postActions: builder.mutation({
        query: (tables) => ({
          url: '/restaurants',
          method: 'POST',
          body: { tables },
        }),
      }),

  })
});

export const { usePostActionsMutation  } = referralTableActionsApi;