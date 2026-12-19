
const express = require("express");
const app = express();

app.use(express.json());
app.use(express.static("public"));

app.post("/api/processos", async (req, res) => {
  try {
    const { numero } = req.body;

    if (!numero) {
      return res.status(400).json({
        erro: "Informe o número do processo."
      });
    }

    const resposta = await fetch(
      "https://api-publica.datajud.cnj.jus.br/api_publica_tjsp/_search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          query: {
            match: {
              numeroProcesso: numero.replace(/\D/g, "")
            }
          }
        })
      }
    );

    const dados = await resposta.json();
    res.status(resposta.status).json(dados);

  } catch (erro) {
    res.status(500).json({
      erro: "Não foi possível consultar o processo."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("DOCS iniciado na porta " + PORT);
});
