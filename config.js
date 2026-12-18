// Configurações de acesso ao leitor.
// Enquanto os campos estiverem vazios, o site abre sem pedir login.

// 1) Usuário e senha.
//    usuario: o nome de usuário que você escolher.
//    senhaHash: gerado a partir da sua senha (a senha NÃO vai para o código).
//    Para gerar o senhaHash, abra o site no navegador, aperte F12, vá em "Console",
//    troque SUA_SENHA pela senha escolhida, cole o comando e aperte Enter:
//
//    (async()=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('leitor-patrimonio:'+'SUA_SENHA'));console.log([...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''))})()
//
//    O resultado (uma sequência de letras e números) é o senhaHash.
window.ACESSO_SENHA = {
  usuario: '',
  senhaHash: ''
};

// 2) Login da Microsoft (conta da empresa). Preencha depois que o TI registrar o aplicativo.
window.LOGIN_CONFIG = {
  clientId: '',   // ID do aplicativo (cliente)
  tenantId: ''    // ID do diretório (locatário)
};
