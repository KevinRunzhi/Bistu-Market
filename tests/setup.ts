import { expect, afterEach, beforeEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom'

// Set test environment variables before any tests run
process.env.JWT_SECRET = 'test-secret-key-for-testing'

afterEach(() => {
  cleanup()
})
