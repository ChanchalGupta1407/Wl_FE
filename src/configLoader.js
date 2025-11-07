export async function loadConfig() {
    const response = await fetch('/config.json');
    const allConfigs = await response.json();

    const env = window.location.hostname;
    let config = allConfigs.local; //defualt 

    if (env.includes('dev')) config = allConfigs.dev;
    else if (env.includes('stage')) config = allConfigs.satge;
    else if (env.includes('prod')) config = allConfigs.prod;

    window.RUNTIME_CONFIG = config

}