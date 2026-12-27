
import multer from "multer";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

const uploader = (dir = "/") => {
  const isProviderUpload =
    dir.replace(/^[/\\]+|[/\\]+$/g, "") === "provider";

  const myStorage = multer.diskStorage({
    // ==========================================
    // FILE DESTINATION
    // ==========================================
    destination: (req, file, cb) => {
      try {
        // --------------------------------------
        // USER REGISTRATION IMAGE
        // --------------------------------------
        if (!isProviderUpload) {
          if (file.fieldname !== "image") {
            return cb(
              new Error(`Unexpected file field: ${file.fieldname}`),
              ""
            );
          }

          const userImagePath = path.join(
            process.cwd(),
            "public",
            "uploads",
            "user"
          );

          fs.mkdirSync(userImagePath, { recursive: true });

          return cb(null, userImagePath);
        }

        // --------------------------------------
        // PROVIDER UPLOADS
        // --------------------------------------
        const authReq = req as typeof req & {
          loggedInUser?: {
            id?: string;
          };
        };

        const userId = authReq.loggedInUser?.id;

        if (!userId) {
          return cb(
            new Error("Authenticated user not found"),
            ""
          );
        }

        const fileCategory =
          file.fieldname === "profileImage"
            ? "profile"
            : "verification";

        const providerPath = path.join(
          process.cwd(),
          "uploads",
          "providers",
          userId,
          fileCategory
        );

        fs.mkdirSync(providerPath, { recursive: true });

        return cb(null, providerPath);
      } catch (error) {
        return cb(error as Error, "");
      }
    },

    // ==========================================
    // UNIQUE FILE NAME
    // ==========================================
    filename: (req, file, cb) => {
      const extension = path.extname(file.originalname).toLowerCase();

      const uniqueFilename = `${randomUUID()}${extension}`;

      cb(null, uniqueFilename);
    },
  });

  // ==========================================
  // FILE TYPE VALIDATION
  // ==========================================
  const multerobj = multer({
    storage: myStorage,

    fileFilter: (req, file, cb) => {
      const extension = path
        .extname(file.originalname)
        .toLowerCase();

      // --------------------------------------
      // REGISTRATION IMAGE
      // --------------------------------------
      if (!isProviderUpload) {
        const allowedExtensions = [
          ".jpg",
          ".jpeg",
          ".png",
          ".webp",
        ];

        const allowedMimeTypes = [
          "image/jpeg",
          "image/png",
          "image/webp",
        ];

        if (
          file.fieldname !== "image" ||
          !allowedExtensions.includes(extension) ||
          !allowedMimeTypes.includes(file.mimetype)
        ) {
          return cb(
            new Error("Invalid registration image format")
          );
        }

        return cb(null, true);
      }

      // --------------------------------------
      // PROVIDER FILES
      // --------------------------------------
      const allowedTypes: Record<
        string,
        { extensions: string[]; mimeTypes: string[] }
      > = {
        profileImage: {
          extensions: [".jpg", ".jpeg", ".png", ".webp"],
          mimeTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
          ],
        },

        citizenshipFront: {
          extensions: [".jpg", ".jpeg", ".png", ".pdf"],
          mimeTypes: [
            "image/jpeg",
            "image/png",
            "application/pdf",
          ],
        },

        citizenshipBack: {
          extensions: [".jpg", ".jpeg", ".png", ".pdf"],
          mimeTypes: [
            "image/jpeg",
            "image/png",
            "application/pdf",
          ],
        },

        professionalCertificate: {
          extensions: [".jpg", ".jpeg", ".png", ".pdf"],
          mimeTypes: [
            "image/jpeg",
            "image/png",
            "application/pdf",
          ],
        },
      };

      const allowed = allowedTypes[file.fieldname];

      if (
        !allowed ||
        !allowed.extensions.includes(extension) ||
        !allowed.mimeTypes.includes(file.mimetype)
      ) {
        return cb(
          new Error(
            `Invalid file type for ${file.fieldname}`
          )
        );
      }

      return cb(null, true);
    },

    // ==========================================
    // UPLOAD LIMITS
    // ==========================================
    limits: {
      fileSize: 5 * 1024 * 1024,
      files: isProviderUpload ? 4 : 1,
      fields: 10,
    },
  });

  return multerobj;
};

export default uploader;
