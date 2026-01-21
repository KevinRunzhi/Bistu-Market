/**
 * T072 [US3] Image upload helper
 * Handles local vs cloud storage based on UPLOAD_PROVIDER env var
 */
import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'
import { randomUUID } from 'crypto'

// Configuration
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']

export interface UploadResult {
  success: boolean
  url?: string
  error?: string
}

export interface UploadValidationResult {
  valid: boolean
  error?: string
}

/**
 * Validate uploaded file
 */
export function validateUpload(file: File | { name: string; type: string; size: number }): UploadValidationResult {
  // Check file type
  if (file.type && !ALLOWED_FILE_TYPES.includes(file.type)) {
    return { valid: false, error: '不支持的文件格式，仅支持 jpg、jpeg、png、webp' }
  }

  // Check file extension
  const ext = getFileExtension(file.name)
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { valid: false, error: '不支持的文件扩展名' }
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: `文件大小不能超过${MAX_FILE_SIZE / 1024 / 1024}MB` }
  }

  if (file.size === 0) {
    return { valid: false, error: '文件不能为空' }
  }

  return { valid: true }
}

/**
 * Get file extension from filename
 */
function getFileExtension(filename: string): string {
  const lastDotIndex = filename.lastIndexOf('.')
  if (lastDotIndex === -1) return ''
  return filename.slice(lastDotIndex).toLowerCase()
}

/**
 * Generate unique filename
 */
export function generateFilename(originalFilename: string): string {
  const ext = getFileExtension(originalFilename)
  return `${randomUUID()}${ext}`
}

/**
 * Save image to local storage
 */
export async function saveImageLocally(
  buffer: Buffer,
  filename: string
): Promise<UploadResult> {
  try {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')

    // Create upload directory if it doesn't exist
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    const filePath = path.join(uploadDir, filename)
    await writeFile(filePath, buffer)

    // Return public URL
    const url = `/uploads/${filename}`
    return { success: true, url }
  } catch (error) {
    console.error('Error saving image locally:', error)
    return { success: false, error: '保存图片失败' }
  }
}

/**
 * Upload image to cloud storage (placeholder for future implementation)
 */
export async function saveImageToCloud(
  buffer: Buffer,
  filename: string
): Promise<UploadResult> {
  // Placeholder for cloud storage implementation
  // This would integrate with services like:
  // - Cloudflare R2
  // - Alibaba Cloud OSS
  // - Tencent Cloud COS
  // - AWS S3

  const provider = process.env.UPLOAD_PROVIDER || 'local'

  switch (provider) {
    case 'r2':
      // TODO: Implement Cloudflare R2 upload
      return { success: false, error: 'R2 上传功能尚未实现' }

    case 'oss':
      // TODO: Implement Alibaba Cloud OSS upload
      return { success: false, error: 'OSS 上传功能尚未实现' }

    case 'cos':
      // TODO: Implement Tencent Cloud COS upload
      return { success: false, error: 'COS 上传功能尚未实现' }

    default:
      // Fallback to local storage
      return saveImageLocally(buffer, filename)
  }
}

/**
 * Handle image upload (main entry point)
 */
export async function uploadImage(
  file: File | { buffer: Buffer; name: string; type: string; size: number }
): Promise<UploadResult> {
  // Validate file
  const validation = validateUpload(file)
  if (!validation.valid) {
    return { success: false, error: validation.error }
  }

  // Get buffer
  let buffer: Buffer
  if ('arrayBuffer' in file) {
    const arrayBuffer = await file.arrayBuffer()
    buffer = Buffer.from(arrayBuffer)
  } else if ('buffer' in file) {
    buffer = file.buffer
  } else {
    return { success: false, error: '无法读取文件' }
  }

  // Generate filename
  const filename = generateFilename(file.name)

  // Save to storage (local or cloud based on env)
  const provider = process.env.UPLOAD_PROVIDER || 'local'

  if (provider === 'local') {
    return saveImageLocally(buffer, filename)
  } else {
    return saveImageToCloud(buffer, filename)
  }
}

/**
 * Delete image from storage
 */
export async function deleteImage(url: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Extract filename from URL
    const filename = url.split('/').pop()
    if (!filename) {
      return { success: false, error: '无效的图片地址' }
    }

    const filePath = path.join(process.cwd(), 'public', 'uploads', filename)

    // Check if file exists before deleting
    if (existsSync(filePath)) {
      const { unlink } = await import('fs/promises')
      await unlink(filePath)
    }

    return { success: true }
  } catch (error) {
    console.error('Error deleting image:', error)
    return { success: false, error: '删除图片失败' }
  }
}

/**
 * Batch upload images
 */
export async function uploadImages(
  files: (File | { buffer: Buffer; name: string; type: string; size: number })[]
): Promise<{ results: UploadResult[]; successCount: number; failCount: number }> {
  const results: UploadResult[] = []
  let successCount = 0
  let failCount = 0

  for (const file of files) {
    const result = await uploadImage(file)
    results.push(result)
    if (result.success) {
      successCount++
    } else {
      failCount++
    }
  }

  return { results, successCount, failCount }
}

/**
 * Validation functions for component use
 */
export function validateFileType(file: { type: string }): boolean {
  return ALLOWED_FILE_TYPES.includes(file.type)
}

export function validateFileExtension(filename: string): boolean {
  const ext = getFileExtension(filename)
  return ALLOWED_EXTENSIONS.includes(ext)
}

export function validateFileSize(file: { size: number }): boolean {
  return file.size > 0 && file.size <= MAX_FILE_SIZE
}

// Constants for use in components
export const MAX_IMAGES = 9
export const MAX_FILE_SIZE_MB = MAX_FILE_SIZE / 1024 / 1024
