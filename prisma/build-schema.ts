import fs from "fs";
import path from "path";

const modelsDir = path.join(__dirname, "Models");    
const schemaFile = path.join(__dirname, "schema.prisma");

let schema = "";

// lê todos os arquivos .prisma na pasta parts e concatena
fs.readdirSync(modelsDir)
  .filter(file => file.endsWith(".prisma"))
  .forEach(file => {
    const content = fs.readFileSync(path.join(modelsDir, file), "utf-8");
    schema += content + "\n\n";
  });

// adiciona generator e datasource no topo
const generatorDatasource = `
generator client {
  provider = "prisma-client-js"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
`;

fs.writeFileSync(schemaFile, generatorDatasource + "\n\n" + schema);

console.log("✅ Schemas gerado com sucesso!");
