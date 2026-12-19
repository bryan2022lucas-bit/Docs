const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  contentSecurityPolicy: false
}));

app.use(express.json({ limit: "20kb" }));

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100
}));

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (req, res) => {
  res.json({
    status: "online",
    painel: "DOCS"
  });
});

// Consulta de CEP
app.get("/api/cep/:cep", async (req, res) => {
  try {
    const cep = req.params.cep.replace(/\D/g, "");

    if (cep.length !== 8) {
      return res.status(400).json({ erro: "CEP inválido." });
    }

    const resposta = await fetch(
      `https://brasilapi.com.br/api/cep/v2/${cep}`
    );

    const dados = await resposta.json();
    res.status(resposta.status).json(dados);
  } catch {
    res.status(500).json({ erro: "Erro ao consultar CEP." });
  }
});

// Consulta de CNPJ
app.get("/api/cnpj/:cnpj", async (req, res) => {
  try {
    const cnpj = req.params.cnpj.replace(/\D/g, "");

    if (cnpj.length !== 14) {
      return res.status(400).json({ erro: "CNPJ inválido." });
    }

    const resposta = await fetch(
      `https://brasilapi.com.br/api/cnpj/v1/${cnpj}`
    );

    const dados = await resposta.json();
    res.status(resposta.status).json(dados);
  } catch {
    res.status(500).json({ erro: "Erro ao consultar CNPJ." });
  }
});

// Consulta de processos judiciais públicos
app.post("/api/processos", async (req, res) => {
  try {
    const { termo } = req.body;

    if (!termo || typeof termo !== "string" || termo.length > 100) {
      return res.status(400).json({
        erro: "Informe um termo válido para pesquisa."
      });
    }

    const resposta = await fetch(
      "https://api-publica.datajud.cnj.jus.br/api_publica_tjsp/_search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `APIKey ${process.env.DATAJUD_API_KEY || ""}`
        },
        body: JSON.stringify({
          query: {
            match: {
              "numeroProcesso": termo
            }
          },
          size: 10
        })
      }
    );

    const dados = await resposta.json();
    res.status(resposta.status).json(dados);
  } catch {
    res.status(500).json({
      erro: "Não foi possível consultar os processos."
    });
  }
});

// CPF: não consulta dados cadastrais sem provedor autorizado
app.post("/api/cpf", (req, res) => {
  res.status(501).json({
    erro: "Consulta cadastral indisponível. Configure um provedor autorizado."
  });
});

// E-mail: apenas validação básica de formato
app.post("/api/email", (req, res) => {
  const { email } = req.body || {};
  const valido =
    typeof email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  res.json({ emailValido: valido });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`DOCS online na porta ${PORT}`);
});
