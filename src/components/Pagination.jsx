import * as React from "react";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import { styled } from "@mui/material/styles";

const CustomPagination = styled(Pagination)(({ theme }) => ({
  "& .MuiPaginationItem-root": {
    border: "1px solid #D9D9D999",
    margin: "0 10px",
  },
  "& .Mui-selected": {
    border: "1px solid #13D8AA",
    color: "#13D8AA",
    fontWeight: "bold",
  },
  "& .MuiPaginationItem-previousNext": {
    color: "black",
    backgroundColor: "#D9D9D9",
  },
}));

export default function TablePagination({
  page,
  totalCount,
  itemsPerPage,
  onChange,
}) {
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  return (
    <Stack
      spacing={2}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2px",
      }}
    >
      <CustomPagination
        count={totalPages}
        page={page}
        onChange={(_, newPage) => onChange(newPage)}
        variant="outlined"
        shape="rounded"
      />
    </Stack>
  );
}
