import axios, { AxiosInstance } from "axios";
import https from "https";
import fs from "fs";
import path from "path";
import forge from "node-forge";

interface ConnectWithAxiosOptions {
  baseURL: string;
  endpoint: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  data?: any;
  headers?: Record<string, string>;
  useMTLS?: boolean;
  pfxPath?: string; // Caminho local do .pfx
  pfxUrl?: string; // URL remoto (Cloudinary, S3, etc)
  passphrase?: string;
}

let cachedInstances: Record<string, AxiosInstance> = {};

/**
 * Axios com mTLS dinâmico e PFX remoto usando node-forge
 */
export async function axiosApi({
  baseURL,
  endpoint,
  method = "POST",
  data,
  headers,
  useMTLS = false,
  pfxPath,
  pfxUrl,
  passphrase,
}: ConnectWithAxiosOptions) {
  let httpsAgent: https.Agent | undefined;

  if (useMTLS) {
    let pfxBuffer: Buffer | null = null;

    // 1️⃣ Certificado local
    if (pfxPath) {
      if (!fs.existsSync(pfxPath))
        throw new Error(`PFX file not found at path: ${pfxPath}`);
      pfxBuffer = fs.readFileSync(path.resolve(pfxPath));
    }
    // 2️⃣ Certificado remoto
    else if (pfxUrl) {
      const res = await axios.get<ArrayBuffer>(pfxUrl, {
        responseType: "arraybuffer",
      });
      pfxBuffer = Buffer.from(res.data);
      if (pfxBuffer.length < 100)
        throw new Error("PFX remoto inválido. Verifique link RAW.");
     
    }

    if (!pfxBuffer) throw new Error("PFX não carregado (pfxPath ou pfxUrl).");
    if (!passphrase) throw new Error("Passphrase do PFX não informada.");

    // 🔑 Parse PFX usando node-forge
    const pfxAsn1 = forge.asn1.fromDer(pfxBuffer.toString("binary"));
    const pfx = forge.pkcs12.pkcs12FromAsn1(pfxAsn1, false, passphrase);

    let keyPem = "";
    let certPem = "";

    for (const safeContents of pfx.safeContents) {
      for (const safeBag of safeContents.safeBags) {
        if (safeBag.type === forge.pki.oids.pkcs8ShroudedKeyBag) {
          const privateKey = safeBag.key;
          keyPem = forge.pki.privateKeyToPem(privateKey);
        } else if (safeBag.type === forge.pki.oids.certBag) {
          const cert = safeBag.cert;
          certPem += forge.pki.certificateToPem(cert);
        }
      }
    }

    if (!keyPem || !certPem)
      throw new Error("Não foi possível extrair key/cert do PFX.");
    const verifyCertificateTLS =
      process.env.AILOS_HTTP_AGENT_VERIFY_CERTIFICATE_TLS === "true"
        ? true
        : false;

    httpsAgent = new https.Agent({
      key: keyPem,
      cert: certPem,
      rejectUnauthorized:
        verifyCertificateTLS !== null ? verifyCertificateTLS : true, // 🔒 produção: true se certificado válido
    });
  }

  // 🔄 Cache por baseURL
  if (!cachedInstances[baseURL]) {
    cachedInstances[baseURL] = axios.create({
      baseURL,
      httpsAgent,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...headers,
      },
    });
  }

  const api = cachedInstances[baseURL];

  // 🔗 Executa request
  try {
    const response = await api.request({
      url: endpoint,
      method,
      data,
      headers,
    });

    return {
      data: response.data,
      status: response.status,
      statusText: response.statusText,
      error: false,
    };
  } catch (err: any) {
    // 🔹 AxiosError: retorna dados de erro sem lançar
    if (err.response) {
      return {
        data: err.response.data ?? null,
        status: err.response.status,
        statusText: err.response.statusText,
        error: true,
      };
    }

    // 🔹 Erro de rede ou outro inesperado
    return {
      data: null,
      status: 500,
      statusText: err.message ?? "Erro interno",
      error: true,
    };
  }
}
