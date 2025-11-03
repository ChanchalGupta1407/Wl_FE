import * as React from 'react';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import PropTypes from 'prop-types';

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
    backgroundColor: '#D9D9D9',
  },
}));

export default function TablePagination({
  page = 1,
  totalCount = 0,
  itemsPerPage = 10,
  onPageChange = () => {},
}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeItemsPerPage = Math.max(1, Number(itemsPerPage) || 10);
  const safeTotalCount = Math.max(0, Number(totalCount) || 0);
  const totalPages = Math.max(1, Math.ceil(safeTotalCount / safeItemsPerPage));
  const currentPage = Math.min(safePage, totalPages);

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
      <CustomPagination
        count={totalPages}
        page={currentPage}
        onChange={(_, newPage) => onPageChange(newPage)}
        variant="outlined"
        shape="rounded"
        siblingCount={0}
        boundaryCount={2}
      />
    </Stack>
  );
}

TablePagination.propTypes = {
  page: PropTypes.number,
  totalCount: PropTypes.number,
  itemsPerPage: PropTypes.number,
  onPageChange: PropTypes.func,
};
