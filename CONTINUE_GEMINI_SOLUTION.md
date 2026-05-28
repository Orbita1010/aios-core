# Solução para usar Gemini com Continue.dev

## ❌ Problema Encontrado:

Continue.dev tem suporte limitado para providers. O provider "google" pode não ser reconhecido nativamente.

## ✅ Soluções Disponíveis:

### Opção 1: Usar Continue com Providers Suportados
- ✅ Anthropic Claude (totalmente suportado)
- ✅ OpenAI (totalmente suportado)
- ⚠️ Ollama (local)
- ❌ Google Gemini (suporte limitado/indireto)

### Opção 2: Usar Extensão Alternativa para Gemini

Instalar extensão nativa do Google Gemini no VS Code:
```
1. Ctrl+Shift+X (Extensions)
2. Procura: "Google Gemini"
3. Instala a extensão oficial
4. Configure API key
```

Esta extensão te permite usar Gemini diretamente sem Continue.dev.

### Opção 3: Usar OpenRouter (Proxy)

OpenRouter permite acessar Gemini via API única:
```
1. Criar conta em openrouter.ai
2. Adicionar Gemini como modelo
3. Configurar Continue para usar OpenRouter
```

## 📌 Recomendação Imediata:

Por enquanto, Continue está configurado com **Claude** que funciona perfeitamente. 

Para usar **Gemini**, instale a extensão nativa do Google. Ambas podem coexistir no VS Code.

---

**Ficheiro de configuração**: c:\Users\kidim\.continue\config.json
