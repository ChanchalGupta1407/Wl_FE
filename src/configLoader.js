export async function loadConfig() {
  const response = await fetch('/config.json');
  const allConfigs = await response.json();

  const env = window.location.hostname;
  let config = allConfigs.prod; //defualt
  if (env.includes('localhost')) config = allConfigs.local;
  else if (env.includes('dev')) config = allConfigs.dev;
  else if (env.includes('stage')) config = allConfigs.stage;
  // else config = allConfigs.prod;

  window.RUNTIME_CONFIG = config;
}
