import cloudinary from "../config/cloudinary";

export const uploadToCloudinary = (
    fileBuffer: Buffer,
    folder: string,
    resourceType: 'raw' | 'image' = 'raw'
) : Promise<string> => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: resourceType
            },
            (error, result) => {
                if(error || !result) {
                    reject(error || new Error("Upload failed"))
                    return 
                }
                resolve(result.secure_url)
            }
        ).end(fileBuffer)
    })
}

export const deleteFromCloudinary = async (url : string) : Promise<void> => {
    const parts = url.split('/')
    const filename = parts[parts.length -1].split('.')[0]
    const folder = parts[parts.length - 2]
    const publicId = `${folder}/${filename}`

    await cloudinary.uploader.destroy(publicId, {resource_type: 'raw'})
}