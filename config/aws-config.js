require("dotenv").config();
const AWS = require("aws-sdk");

// configure AWS
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

// create S3 instance
const s3 = new AWS.S3();

// bucket name
const S3_BUCKET = process.env.S3_BUCKET;

module.exports = { s3, S3_BUCKET };
