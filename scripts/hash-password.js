import crypto from 'node:crypto'

const ITERATIONS = 100000
const password = process.argv[2]
if (!password) {
  console.error('Usage: node scripts/hash-password.js <password>')
  process.exit(1)
}

const salt = crypto.randomBytes(16)
const derived = crypto.pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256')
console.log(
  `pbkdf2-sha256$${ITERATIONS}$${salt.toString('base64')}$${derived.toString('base64')}`
)
