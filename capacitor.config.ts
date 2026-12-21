import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = process.env.CAPACITOR_SERVER_URL || "http://192.168.1.3:3000";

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
