import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

export type WifiConfiguration = {
  wifiSsid: string;
  wifiPassword: string;
};

export function loadEnvironment(): void {
  if (existsSync(".env")) {
    loadEnvFile(".env");
  }
}

export function getEnvValue(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function getWifiConfiguration(): WifiConfiguration {
  return {
    wifiSsid: getEnvValue("SMARTHOME_WIFI_SSID"),
    wifiPassword: getEnvValue("SMARTHOME_WIFI_PASSWORD"),
  };
}
