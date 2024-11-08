import React from 'react';
import styled from 'styled-components';
import { IoMdClose } from "react-icons/io";
import { useDispatch, useSelector } from 'react-redux';
import { removeUserImage } from '../services/Restaurant Manager/Restaurants/restaurantSlice';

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
  top: 0px;
  right: 0px;
  background: rgba(180, 180, 180, 0.8);
  color: black;
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-weight: 700;
  text: large;
`;

const ImageCard = ({ imageUrl }) => {
  const dispatch = useDispatch();

  const onClose = (imageUrl) => {
    dispatch(removeUserImage(imageUrl))
  };

  return (
  <Card>
    <Image src={imageUrl} alt="Card Image" />
    <CloseButton onClick={() => onClose(imageUrl)}><IoMdClose /></CloseButton>
  </Card>
);}

export default ImageCard;
