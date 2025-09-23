import { Card, CardContent, CardMedia, Typography } from '@material-ui/core';
import React from 'react';

const ImageTextCard = ({ image_url, title }) => {
  return (
    <Card
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '20px',
        width: '200px',
      }}
    >
      <CardMedia component="img" sx={{ height: '90%' }} image={image_url} />

      <div>
        <h2 className="text-center font-bold text-black"> {title}</h2>
      </div>
    </Card>
  );
};

export default ImageTextCard;
