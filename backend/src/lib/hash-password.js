// "npm run hash-password" chalane par .env ke liye aik random JWT_SECRET aur aik mazboot password banata hai.
import crypto from 'node:crypto';

const secret = crypto.randomBytes(48).toString('base64url');
const password = crypto.randomBytes(12).toString('base64url');

console.log('\nIn dono lines ko apni .env file mein copy karein:\n');
console.log(`JWT_SECRET=${secret}`);
console.log(`ADMIN_PASSWORD=${password}`);
console.log('\nPassword kahin mehfooz jagah likh lein.\n');
