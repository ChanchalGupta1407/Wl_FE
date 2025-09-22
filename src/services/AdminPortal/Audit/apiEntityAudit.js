import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "../../../utils/baseQueryWithAuth";

export const entityAuditApi = createApi({
  reducerPath: "auditapi",
  baseQuery: baseQueryWithAuth,
  endpoints: (builder) => ({
    entityGetAudits: builder.query({
      query: ({
        page = 1,
        limit = 10,
        fromDate,
        toDate,
        entity_name,
        status,
        activity_status,
        audit_status,
      } = {}) => {
        const params = new URLSearchParams({
          page,
          limit,
        });

        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);
        if (entity_name) params.append("entity_name", entity_name);
        if (status) params.append("status", status);
        if (activity_status) params.append("activity_status", activity_status);
        if (audit_status) params.append("audit_status", audit_status);

        return `/admin/entities?${params.toString()}`;
      },
    }),
  }),
});

export const { useEntityGetAuditsQuery } = entityAuditApi;
