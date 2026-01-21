import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const adminStudentNo = process.env.ADMIN_SEED_STUDENT_NO || 'ADMIN001'
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'admin123'

  // Check if admin already exists
  const existingAdmin = await prisma.user.findUnique({
    where: { studentNo: adminStudentNo },
  })

  if (existingAdmin) {
    console.log('Admin user already exists, skipping seed')
    return
  }

  // Create admin user
  const passwordHash = await bcrypt.hash(adminPassword, 10)

  const admin = await prisma.user.create({
    data: {
      studentNo: adminStudentNo,
      passwordHash,
      nickname: '管理员',
      role: 'ADMIN',
    },
  })

  console.log('Admin user created:', {
    studentNo: admin.studentNo,
    nickname: admin.nickname,
    role: admin.role,
  })
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
