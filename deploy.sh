#!/bin/bash

## Use default if there is no named profile created
export AWS_PROFILE=deotech

npm run build

aws s3 cp dist/ s3://workleisure-restaurant-fe/ --recursive

aws cloudfront create-invalidation --distribution-id E3DA9GE99B740N --paths "/*"