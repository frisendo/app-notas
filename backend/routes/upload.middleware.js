import multer from "multer";

// Multer procesa el multipart/form-data de la subida de imágenes y deja el
// fichero en disco. `diskStorage` permite decidir dónde y con qué nombre:
// `nota-<id>-<timestamp>.<ext>` evita colisiones y conserva el origen.
//
// Guardar en el disco local es válido para desarrollo; en producción el
// sistema de ficheros de los PaaS es efímero (se vacía en cada redeploy),
// y lo correcto sería un servicio externo como S3 o Cloudinary (Lección 17).
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const ext = file.originalname.split(".").pop();
    cb(null, `nota-${req.params.id}-${Date.now()}.${ext}`);
  },
});

export const upload = multer({ storage });
