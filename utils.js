export function checkEnv(){
    const env = process.env;
    if (!env.API_KEY || !env.API_URL || !env.API_MODEL) {
        throw new Error("Missing required environment variables. Please check your .env file.");
    }
    console.log("Environment variables are set correctly.");
    return true;
}