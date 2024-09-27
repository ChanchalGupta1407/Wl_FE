import React from 'react';
import styled from 'styled-components';
import { GrGallery } from "react-icons/gr";

const Card = styled.div`
  position: relative;
  width: 140px;
  height: 140px;
  overflow: hidden;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  margin: 10px;
  border: 1px dashed rgba(50, 69, 88, 0.5);
  background-color: #f7fafc; /* Tailwind CSS gray-100 equivalent */
`;



const AddImageCard = () => (
  <Card>
   <div className='w-full h-full gap-3 flex flex-col justify-center items-center'>
   <GrGallery color="#991b1b" size="30px"  className='hover:cursor-pointer'/>
   <div style={{ color: "#808080" }} className='hover:cursor-pointer'>Add Images</div>
   </div>
  </Card>
);

export default AddImageCard;
