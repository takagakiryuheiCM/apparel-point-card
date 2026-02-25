import { Readable } from "stream";
import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { Logger } from "@/domain/support/logger";

export const uploadStreamToS3 = async (
  s3Client: S3Client,
  bucket: string,
  key: string,
  body: Readable,
  logger: Logger,
) => {
  const upload = new Upload({
    client: s3Client,
    params: {
      Bucket: bucket,
      Key: key,
      Body: body,
    },
  });

  let uploadedBytes = 0;
  upload.on("httpUploadProgress", (progress) => {
    if (progress.loaded != null && progress.loaded > uploadedBytes) {
      logger.info(`Uploaded ${progress.loaded} bytes to S3`);
      uploadedBytes = progress.loaded;
    }
  });

  await upload.done();
};
