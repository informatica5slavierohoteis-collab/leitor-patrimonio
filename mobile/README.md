# Apps Android e iPhone – Leitor de patrimônio

O app é a mesma página do leitor (`index.html` na raiz), empacotada com [Capacitor](https://capacitorjs.com).
Cada push gera os builds automaticamente pelo GitHub Actions (`.github/workflows/apps-mobile.yml`).

## Android (APK)
1. Abra a aba **Actions** do repositório e clique na última execução "Apps Android e iPhone".
2. Baixe o arquivo **patrimonio-android-apk** (dentro de *Artifacts*).
3. Descompacte e envie o `patrimonio-android.apk` para o celular, ou baixe direto no celular.
4. Ao instalar, permita "instalar apps desconhecidos" para o navegador/gerenciador de arquivos.

Quando for criada uma tag `v*` (ex.: `v1.0.0`), o APK também aparece na aba **Releases**.

## iPhone
O iPhone só instala apps assinados pela Apple. O workflow gera o **projeto Xcode** (`patrimonio-iphone-projeto-xcode.zip`),
que precisa ser aberto em um Mac com Xcode:
1. Abra `App.xcworkspace` no Xcode (dentro do zip).
2. Em *Signing & Capabilities*, escolha seu Apple ID (conta gratuita serve para teste; o app expira em 7 dias).
3. Conecte o iPhone, escolha-o como destino e clique em *Run*.

Enquanto isso não for feito, o iPhone já pode usar a versão web instalada na tela de início:
abra o link do GitHub Pages no Safari → Compartilhar → **Adicionar à Tela de Início**.

## Alterar o app
Edite `index.html` na raiz. O workflow copia a página para o app a cada build.
