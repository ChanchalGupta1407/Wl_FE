import React from 'react';
import styled from 'styled-components';
import { IoMdClose } from "react-icons/io";

const Card = styled.div`
  position: relative;
  width: 140px;
  height: 140px;
  overflow: hidden;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  margin: 10px;
`;

const Image = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 6px;
  right: 6px;
  background: rgba(239, 68, 68, 0.9); /* Tailwind red-500 */
  color: white;
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s ease-in-out;

  &:hover {
    background: rgba(220, 38, 38, 1); /* Tailwind red-600 */
  }
`;

const ImageCard = ({ imageUrl, onRemove }) => {
  return (
    <Card>
      <Image src={imageUrl} alt="Card Image" />
      {onRemove && (
        <CloseButton onClick={() => onRemove(imageUrl)}>
          <IoMdClose size={14} />
        </CloseButton>
      )}
    </Card>
  );
};

export default ImageCard;
