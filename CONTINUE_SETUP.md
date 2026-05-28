# Configuração Continue.dev para AIOS KumbuFlow

## Overview

Este documento descreve como configurar e usar a extensão Continue.dev com o projeto AIOS KumbuFlow.

## Arquivos de Configuração

### 1. `.continue/config.yaml` (Principal)
- **Localização**: `c:\Users\kidim\.continue\config.yaml`
- **Função**: Configuração central do Continue com modelos, context providers e regras de indexação
- **Conteúdo**:
  - Models: Gemini 3.1 Pro configurado
  - File index: Inclui `.py` e `.md` do projeto
  - Python config: Versão 3.14
  - Ignore patterns: Exclui cache, venv, etc.

### 2. `.continue/continue.json` (Complementar)
- **Localização**: `c:\Users\kidim\.continue\continue.json`
- **Função**: Configuração avançada com codebase indexing e project settings
- **Conteúdo**:
  - Modelos alternativos (Claude Haiku, Gemini)
  - Context providers (open, tree, diff)
  - Codebase indexing automático
  - File explorer settings

### 3. `.continueignore` (Projeto)
- **Localização**: `c:\Users\kidim\aios-core\.continueignore`
- **Função**: Define padrões de ficheiros a ignorar pelo Continue
- **Inclui**: Python cache, venv, node_modules, .git, logs

### 4. `.vscode/continue-settings.json` (VS Code Local)
- **Localização**: `c:\Users\kidim\aios-core\.vscode\continue-settings.json`
- **Função**: Integração VS Code com Continue
- **Conteúdo**:
  - Debugging settings
  - Python formatter (organizar imports)
  - File watching exclusions
  - Pytest configuration

## Como Usar

### Passo 1: Instalar Continue.dev
```bash
# No VS Code
# Extensions → Search "Continue" → Install "Continue: The open-source AI code assistant"
```

### Passo 2: Recarregar VS Code
```bash
# Ctrl+Shift+P → Developer: Reload Window
```

### Passo 3: Verificar Configuração
- Abrir Command Palette: `Ctrl+Shift+P`
- Procurar: "Continue: Open Config"
- Confirmar que `config.yaml` foi carregado corretamente

### Passo 4: Usar Continue
- **Chat**: `Ctrl+Shift+M` - Abrir chat lateral
- **Inline Edit**: `Ctrl+K` - Editar código inline
- **Code Completion**: Tab - Autocomplete
- **Context**: Selecionar ficheiros ou abrir folder tree

## Estrutura do Projeto (Índices)

Continue indexa automaticamente:

```
packages/kumbuflow/
├── app/
│   ├── api/
│   ├── core/
│   ├── db/
│   ├── modules/
│   │   ├── billing/
│   │   ├── customers/
│   │   └── inventory/
│   └── main.py
├── requirements.txt
└── tests/

docs/
├── stories/
│   └── 001-setup-faturacao.md
└── ...
```

## Features Ativados

✅ **Codebase Indexing**: Continue mantém índice dos ficheiros `.py` para melhor context  
✅ **File Explorer Integration**: Navegar projeto com Continue  
✅ **Git Diff Context**: Mostrar mudanças recentes  
✅ **Python Support**: Type hints, imports, docstrings  
✅ **Auto-exclude**: Ignora `__pycache__`, `.venv`, etc.  

## Troubleshooting

### Continue não encontra ficheiros
1. Verificar `config.yaml` tem `projectPath` correto
2. Executar: `Ctrl+Shift+P` → "Continue: Rebuild Index"
3. Recarregar: `Ctrl+Shift+P` → "Developer: Reload Window"

### Modelos não funcionam
1. Verificar API keys em `.continue/continue.json`
2. Para Gemini: Confirmar `GOOGLE_API_KEY` em variáveis ambiente
3. Para Claude: Verificar `ANTHROPIC_API_KEY`

### Performance lenta
1. Reduzir `codebaseIndexingDepth` em `continue.json` (default: 3)
2. Adicionar mais padrões em `.continueignore`
3. Fechar outros tabs VS Code

### Contexto incompleto
1. Abrir "Continue" → "Settings" → Habilitar "dynamicContextLength"
2. Selecionar manualmente ficheiros com `@` command

## Próximos Passos

1. **Teste a Configuração**:
   ```
   - Abrir ficheiro Python
   - Pressionar Ctrl+Shift+M (Chat)
   - Perguntar: "Explica a estrutura deste projeto"
   ```

2. **Integração com Agents AIOS**:
   - Continue pode ser usado por qualquer agente (@dev, @architect, etc.)
   - Ficheiros de contexto em `.aios-core/.claude/` também indexados

3. **Customizações Futuras**:
   - Adicionar custom context providers
   - Integrar com CodeRabbit
   - Sincronizar com skills AIOS

## Referência Rápida

| Ação | Shortcut |
|------|----------|
| Chat | `Ctrl+Shift+M` |
| Inline Edit | `Ctrl+K` |
| Autocomplete | `Tab` |
| Rebuild Index | `Ctrl+Shift+P` → "Continue: Rebuild Index" |
| Open Config | `Ctrl+Shift+P` → "Continue: Open Config" |

---

**Última Atualização**: 29 de Abril de 2026  
**Versão**: 1.0.0  
**Status**: ✅ Configurado e Pronto
