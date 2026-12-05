// Palavras que a voz lê errado: a chave é a palavra como o jogo escreve
// (minúscula, sem acento) e o valor é como a voz deve ler.
const PRONUNCIAS = {
  leite: "lêite",
  bola: "bóla",
  peixe: "pêixe"
};

function ajustarPronuncia(texto) {
  let resultado = String(texto);

  for (const [errada, certa] of Object.entries(PRONUNCIAS)) {
    const regex = new RegExp(`(?<![\\p{L}])${errada}(?![\\p{L}])`, "giu");
    resultado = resultado.replace(regex, certa);
  }

  return resultado;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  try {
    const { text, timestamps } = req.body || {};

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Texto não informado" });
    }

    if (text.length > 2000) {
      return res.status(400).json({ error: "Texto muito longo" });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
    const voiceId = process.env.ELEVENLABS_VOICE_ID;

    if (!apiKey || !voiceId) {
      return res.status(500).json({ error: "Configuração de voz ausente" });
    }

    const falado = ajustarPronuncia(text);
    const caminho = timestamps ? "/with-timestamps" : "";

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}${caminho}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          "Accept": timestamps ? "application/json" : "audio/mpeg"
        },
        body: JSON.stringify({
          text: falado,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.6,
            similarity_boost: 0.8,
            style: 0,
            use_speaker_boost: true
          }
        })
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error("Erro ElevenLabs:", error);
      return res.status(502).json({ error: "Não foi possível gerar a voz" });
    }

    res.setHeader("Cache-Control", "no-store");

    if (timestamps) {
      const data = await response.json();
      return res.status(200).json({
        audio_base64: data.audio_base64,
        alignment: data.alignment
      });
    }

    const audioBuffer = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    return res.status(200).send(audioBuffer);

  } catch (error) {
    console.error("Erro na API de voz:", error);
    return res.status(500).json({ error: "Erro interno ao gerar áudio" });
  }
}