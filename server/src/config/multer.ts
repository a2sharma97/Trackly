import multer from "multer";

const storage = multer.memoryStorage()

export const uploadPDF = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedMimetypes = [
        'application/pdf',
        'application/octet-stream'  // some clients send PDF as this
    ]

    const isPDF = allowedMimetypes.includes(file.mimetype) &&
                  file.originalname.toLowerCase().endsWith('.pdf')

    if(isPDF) {
        cb(null, true)
    } else {
        cb(new Error('Only PDF files are allowed'))
    }
        
    }
})

export const uploadImage = multer({
    storage,
    limits: {
        fileSize: 2 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
        if(allowedTypes.includes(file.mimetype)) {
            cb(null, true)
        } else {
            cb(new Error('Only JPEG, PNG, and WEBP images are allowed'))
        }
    }
})