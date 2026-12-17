import 'dotenv/config';
import { createApp } from './app.js';
import { getEnv } from './config/env.js';

const env = getEnv();
createApp().listen(env.PORT, () => console.log(`[api] EV Ride Future API listening on :${env.PORT}`));
