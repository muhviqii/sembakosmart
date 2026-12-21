import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = process.env.CAPACITOR_SERVER_URL || "https://sembako-smart.vercel.app";

const config: CapacitorConfig = {
  appId: "com.sembakosmart.berkahjaya",
  appName: "SembakoSmart",
  webDir: "public",
  server: {
    url: serverUrl,
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
  },
};

export default config;
