import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env') });

const env = process.env.ENV // || 'prod'

const config = {
  apiUrl: process.env.BASE_URL,
  userEmail: process.env.USER_EMAIL,
  userPassword: process.env.USER_PASSWORD
}

if (env === 'prod') {
  
  if (!process.env.USER_EMAIL_PROD || !process.env.USER_PASSWORD_PROD) {
    throw Error('Missing environment variables: USER_EMAIL_PROD or USER_PASSWORD_PROD')
  }

  config.apiUrl = process.env.BASE_URL_PROD || process.env.BASE_URL
  config.userEmail= process.env.USER_EMAIL_PROD,
  config.userPassword = process.env.USER_PASSWORD_PROD

}

export { config }