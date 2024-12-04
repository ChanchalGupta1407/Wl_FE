import * as React from 'react';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';

const CustomPagination = styled(Pagination)(({ theme }) => ({
  '& .MuiPaginationItem-root': {
    border: '1px solid #D9D9D999', 
    margin: '0 10px', 
  },
  '& .Mui-selected': { 
    border: '1px solid #13D8AA',
    color: '#13D8AA', 
    fontWeight: 'bold',
  },
  '& .MuiPaginationItem-previousNext': {
    color: 'black',
    backgroundColor: '#D9D9D9'
  },
}));

export default function TablePagination() {
  return (
    <Stack
      spacing={2}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2px',
      }}
    >
      <CustomPagination count={10} variant="outlined" shape="rounded" />
    </Stack>
  );
}
