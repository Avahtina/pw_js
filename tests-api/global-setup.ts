import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

function globalSetup(): void {
  const env = process.env.ENV || 'stage';
  const envFilePath = path.resolve(__dirname, `../utils/envs/.env.${env}`);

  if (!fs.existsSync(envFilePath)) {
    console.error(`Error: .env file not found at ${envFilePath}`);
    process.exit(1);
  }

  dotenv.config({ path: envFilePath, override: true });
}

export default globalSetup;
