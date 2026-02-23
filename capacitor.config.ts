import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'ai.openly.app',
  appName: 'Openly AI',
  webDir: 'out',
  server: {
    androidScheme: 'https',
  },
}

export default config
