import path from "path";
import { promises as fs } from "fs";
import { v4 as uuidv4 } from "uuid";
import { createReadStream, createWriteStream } from "fs";

export const uploadFile = async (file) => {
  try {
    const filePath = file.path;
    const destinationDir = process.env.GCLOUD_STORAGE_BUCKET || "/app/public/images";

    const ext = path.extname(file.originalname);
    const filename = `${uuidv4()}_${file.originalname}`;
    const destinationPath = path.join(destinationDir, filename);

    // Salin file menggunakan stream
    await new Promise((resolve, reject) => {
      const readStream = createReadStream(filePath);
      const writeStream = createWriteStream(destinationPath);

      readStream.on("error", reject);
      writeStream.on("error", reject);
      writeStream.on("finish", resolve);

      readStream.pipe(writeStream);
    });

    // Hapus file asal (di folder uploads/)
    await fs.unlink(filePath);

    // Return URL
    const url = `/images/${filename}`;
    return url;
  } catch (error) {
    console.error("Upload file failed:", error);
    throw error;
  }
};


const deleteFile = (filePath) => {
  return new Promise((resolve, reject) => {
    fs.unlink(filePath, (err) => {
      if (err) {
        return reject(err);
      }
      resolve();
    });
  });
};



// export const uploadFile = async (file) => {
//   try {
//     const bucketName = process.env.GCLOUD_STORAGE_BUCKET;
//     const filePath = file.path;

//     const customMetadata = {
//       contentType: "image/jpeg",
//       metadata: {
//         type: "child-image",
//       },
//     };

//     const optionsUploadObject = {
//       destination: `images/${file.filename}`,
//       metadata: customMetadata,
//     };

//     await storage.bucket(bucketName).upload(filePath, optionsUploadObject);

//     const url = process.env.GCLOUD_STORAGE_OBJECT_URL + file.filename;

//     await deleteFile(filePath);

//     return url;
//   } catch (error) {
//     console.log(error);
//     throw error;
//   }
// };