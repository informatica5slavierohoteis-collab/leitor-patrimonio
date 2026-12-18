# Leitor de patrimônio (TI Slaviero)

App para escanear a etiqueta de um equipamento e ver quem está com ele.

**Acesse:** https://informatica5slavierohoteis-collab.github.io/leitor-patrimonio/

## Atualizar o inventário

Os dados ficam em `inventario.csv` (uma linha por pessoa). Colunas: `nome, setor, computador, monitor, notebook, Periféricos`.

- Para adicionar uma etiqueta, use o botão **Editar etiqueta** no site: ele faz as perguntas e mostra a linha pronta para copiar. Cole a linha no fim do arquivo no GitHub (ícone de lápis) e salve.
- Se a etiqueta já estava com outra pessoa, apague o número dela na linha antiga.
- Números separados por barra (`2/3`) são dois itens. `x` ou vazio significa nada. Texto (ex.: `Pessoal`) vira observação.

Notebooks sem dono aparecem como "Sem dono" (setor TI).
