import fs from "fs"
import path from "path"
import { generateApi } from 'swagger-typescript-api';

/* NOTE: all fields are optional expect one of `input`, `url`, `spec` */
const config = {
  getConfigs: (url, name) => {
    return {
      name: name,
      // output: path.resolve(process.cwd(), "./src/__generated__"),
      url: url,
      httpClientType: "axios", // or "fetch"
      defaultResponseAsSuccess: false,
      generateRouteTypes: true,
      generateResponses: true,
      toJS: true,
      extractRequestParams: true,
      extractRequestBody: true,
      // prettier: { // By default prettier config is load from your project
      //   printWidth: 120,
      //   tabWidth: 2,
      //   trailingComma: "all",
      //   parser: "javascript",
      // },
      defaultResponseType: "void",
      singleHttpClient: true,
      cleanOutput: false,
      enumNamesAsValues: true,
      moduleNameFirstTag: true,
      generateUnionEnums: true,
      extraTemplates: [],
      hooks: {
        onCreateComponent: (component) => {},
        onCreateRequestParams: (rawType) => {},
        onCreateRoute: (routeData) => {},
        onCreateRouteName: (routeNameInfo, rawRouteInfo) => {},
        onFormatRouteName: (routeInfo, templateRouteName) => {},
        onFormatTypeName: (typeName, rawTypeName) => {},
        onInit: (configuration) => {},
        onParseSchema: (originalSchema, parsedSchema) => {},
        onPrepareConfig: (currentConfiguration) => {},
      }
    }
  }
};

generateApi(config.getConfigs("http://192.168.3.14:8000/openapi.json", "backend_apis.ts"))
  .then(({ files, configuration }) => {
    // console.log(configuration);
    const outputPath = path.resolve(process.cwd(), "./src/apis/__generated__");

    if (!fs.existsSync(outputPath)){
      fs.mkdirSync(outputPath, { recursive: true });
    }

    files.forEach(file=>{
      if (file.fileExtension === '.js') {
        fs.writeFileSync(`${outputPath}/${file.fileName}${file.fileExtension}`, file.fileContent);
      }
    });
  })
  .catch(e => console.error(e));

generateApi(config.getConfigs("http://192.168.3.14:5000/openapi.json", "parser_api.ts"))
  .then(({ files, configuration }) => {
    // console.log(configuration);
    const outputPath = path.resolve(process.cwd(), "./src/apis/__generated__");

    if (!fs.existsSync(outputPath)){
      fs.mkdirSync(outputPath, { recursive: true });
    }

    files.forEach(file=>{
      if (file.fileExtension === '.js') {
        fs.writeFileSync(`${outputPath}/${file.fileName}${file.fileExtension}`, file.fileContent);
      }
    });
  })
  .catch(e => console.error(e));

  generateApi(config.getConfigs("http://192.168.3.5:8012/openapi.json", "graph_full_apis.ts"))
  .then(({ files, configuration }) => {
    // console.log(configuration);
    const outputPath = path.resolve(process.cwd(), "./src/apis/__generated__");

    if (!fs.existsSync(outputPath)){
      fs.mkdirSync(outputPath, { recursive: true });
    }

    files.forEach(file=>{
      if (file.fileExtension === '.js') {
        fs.writeFileSync(`${outputPath}/${file.fileName}${file.fileExtension}`, file.fileContent);
      }
    });
  })
  .catch(e => console.error(e));