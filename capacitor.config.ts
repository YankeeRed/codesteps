import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.codesteps.learn',
  appName: 'CodeSteps',
  webDir: 'dist',
  backgroundColor: '#123c3b',
  // DARK means light icons, which suit the dark strips drawn behind the system bars.
  plugins: { SystemBars: { style: 'DARK', initialViewportFitValueHint: 'cover' } },
};
export default config;
