# Local multimodal demo model for a 6 GB GPU

## Recommendation: `qwen2.5vl:3b` through Ollama

Use `qwen2.5vl:3b` as the single-model demo choice. The current Ollama build is a 3.2 GB Q4_K_M quantisation of a 3.75B-parameter vision-language model, accepts text and images, and has a 125K-token advertised context window. It leaves practical headroom on a 6 GB GPU for runtime and a deliberately modest context window. Start at 4K context; do not load the 7B tag on a 6 GB GPU because its download alone is listed as 6.0 GB.

`phi4-mini:3.8b` is a strong 2.5 GB text-only fallback for faster GCSE text and maths explanations, but it cannot inspect images or files. It is not the primary choice because the judging demo benefits from document/image context.

No small local model can guarantee zero hallucinations. LearnLab should minimise them by retrieving factual progress only from the action gateway, asking the model to cite the returned evidence, using low temperature, and having it say when the record does not contain enough evidence. Treat calculations, grades and permissions as server facts—not model output.

## Install and keep GPU memory idle

Install a current Ollama release (the Qwen tag requires Ollama 0.7.0 or later), then run:

```powershell
ollama pull qwen2.5vl:3b
@'
FROM qwen2.5vl:3b
PARAMETER temperature 0
PARAMETER num_ctx 4096
'@ | Set-Content -NoNewline Modelfile.learnlab
ollama create learnlab-vision -f Modelfile.learnlab
```

For every request made by the demo server, send `keep_alive: 0`. Ollama unloads the model immediately after the response, so its weights remain on disk but do not occupy VRAM while reviewers are not using it:

```json
{
  "model": "learnlab-vision",
  "messages": [{"role": "user", "content": "Explain these revision priorities using only the supplied LearnLab record."}],
  "keep_alive": 0
}
```

Validate the actual 6 GB host before the demo: use `ollama ps` plus the GPU monitoring tool while testing one text-only response, one chart/photo, and one PDF-derived image. Cold start is expected after an idle period; this is the trade-off for releasing VRAM.

## Files and privacy

Use images as visual context after converting the relevant PDF page or document section to an image. Keep uploads ephemeral, limit size, and do not send real pupil data to this hackathon setup. The Custom GPT Action gateway and this local-model server are separate integrations: a Custom GPT Action must call a public HTTPS API, whereas Ollama should remain behind your application server rather than exposed directly to the internet.

## Sources

- [Ollama Qwen2.5-VL 3B tag](https://ollama.com/library/qwen2.5vl:3b)
- [Ollama Qwen2.5-VL tags](https://ollama.com/library/qwen2.5vl/tags)
- [Ollama generate API keep_alive](https://docs.ollama.com/api/generate)
- [Ollama Phi-4 mini tag](https://ollama.com/library/phi4-mini:3.8b)
