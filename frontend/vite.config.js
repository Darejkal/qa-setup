import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        assets: path.resolve(__dirname, "./src/assets"),
        services: path.resolve(__dirname, "./src/services"),
        stores: path.resolve(__dirname, "./src/stores"),
        configs: path.resolve(__dirname, "./src/configs"),
        apis: path.resolve(__dirname, "./src/apis"),
        components: path.resolve(__dirname, "./src/components"),
        helpers: path.resolve(__dirname, "./src/helpers"),
        routes: path.resolve(__dirname, "./src/routes"),
        container: path.resolve(__dirname, "./src/container"),
        pages: path.resolve(__dirname, "./src/pages"),
      },
    },
    plugins: [react()],
    define: {
      APP_VERSION: JSON.stringify(env.npm_package_version),
      "import.meta.env.SKIP_PREFLIGHT_CHECK": JSON.stringify(env.SKIP_PREFLIGHT_CHECK),
      "import.meta.env.REACT_APP_API_URL": JSON.stringify(env.REACT_APP_API_URL),
      "import.meta.env.REACT_APP_API_USER": JSON.stringify(env.REACT_APP_API_USER),
      "import.meta.env.REACT_APP_FILE_API_URL": JSON.stringify(env.REACT_APP_FILE_API_URL),
      "import.meta.env.REACT_APP_GENERATE_QUESTION": JSON.stringify(env.REACT_APP_GENERATE_QUESTION),
      "import.meta.env.REACT_APP_INDEXING_API_URL": JSON.stringify(env.REACT_APP_INDEXING_API_URL),
      "import.meta.env.REACT_APP_TEXT_2_SQL": JSON.stringify(env.REACT_APP_TEXT_2_SQL),
      "import.meta.env.REACT_APP_SONAR_API_URL": JSON.stringify(env.REACT_APP_SONAR_API_URL),
      "import.meta.env.REACT_APP_SONAR_SPACE_ID": JSON.stringify(env.REACT_APP_SONAR_SPACE_ID),
      "import.meta.env.REACT_APP_OPENAI_API_URL": JSON.stringify(env.REACT_APP_OPENAI_API_URL),
      "import.meta.env.REACT_APP_STREAM_CHAT_API":JSON.stringify(env.REACT_APP_STREAM_CHAT_API),
      "import.meta.env.REACT_APP_SONAR_API_KEY": JSON.stringify(env.REACT_APP_SONAR_API_KEY),
      "import.meta.env.REACT_APP_OPEN_AI_KEY": JSON.stringify(env.REACT_APP_OPEN_AI_KEY),
      "import.meta.env.REACT_APP_API_MANAGEMENT": JSON.stringify(env.REACT_APP_API_MANAGEMENT),
      "import.meta.env.REACT_APP_API_DATA_SEARCH": JSON.stringify(env.REACT_APP_API_DATA_SEARCH),
      "import.meta.env.REACT_APP_SYSTEM_MONITORING_URL": JSON.stringify(env.REACT_APP_SYSTEM_MONITORING_URL),
      "import.meta.env.REACT_APP_DRAWER_WIDTH": JSON.stringify(env.REACT_APP_DRAWER_WIDTH),
      "import.meta.env.REACT_APP_THEME": JSON.stringify(env.REACT_APP_THEME),
      "import.meta.env.REACT_APP_LANGUAGE": JSON.stringify(env.REACT_APP_LANGUAGE),
      "import.meta.env.REACT_APP_DELAY_GET_DATA": JSON.stringify(env.REACT_APP_DELAY_GET_DATA),
      "import.meta.env.REACT_APP_DEBOUNCE_TIME": JSON.stringify(env.REACT_APP_DEBOUNCE_TIME),
      "import.meta.env.REACT_APP_MAX_SNACKBAR": JSON.stringify(env.REACT_APP_MAX_SNACKBAR),
      "import.meta.env.REACT_APP_AUTO_HIDE_SNACKBAR": JSON.stringify(env.REACT_APP_AUTO_HIDE_SNACKBAR),
      "import.meta.env.IDENTITY_SERVER_BASE": JSON.stringify(env.REACT_APP_IDENTITY_SERVER_BASE),
      "import.meta.env.CLIENT_ID": JSON.stringify(env.REACT_APP_CLIENT_ID),
    },
    esbuild: {
      loader: "jsx",
    },
  };
});
