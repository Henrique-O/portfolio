# Portfólio · Henrique Oliveira

Site estático (HTML, CSS e JS, sem build). Para ver com as animações, rode um servidor local na pasta:

```bash
python3 -m http.server 5517
```

e abra http://localhost:5517.

## Estrutura
- `index.html`: conteúdo (hero, trabalhos, sobre, processo, contato)
- `style.css`: estilos; cores e fontes ficam em `:root`, no topo
- `main.js`: microanimações (títulos, reveal ao rolar, parallax, inclinação 3D, botões magnéticos). Sem JS, o site aparece inteiro; quem ativa "reduzir movimento" no sistema vê tudo parado.
- `assets/`: imagens dos cases

## Trocar mockups por imagens reais
Em cada case, o `index.html` tem um comentário dizendo onde entra o print.
Coloque a imagem em `assets/` e troque o bloco por `<img src="assets/nome.png" alt="descrição">`.

## Publicar no GitHub Pages (grátis)
1. Crie um repositório público no GitHub, por exemplo `portfolio`.
2. Envie estes arquivos para a branch `main`.
3. No repositório: Settings → Pages → Source: "Deploy from a branch" → `main` / `(root)` → Save.
4. Em cerca de 1 minuto o site fica em `https://henrique-o.github.io/portfolio/`.

Para usar um endereço como `henriqueoliveira.dev`, compre o domínio e configure em Settings → Pages → Custom domain.
