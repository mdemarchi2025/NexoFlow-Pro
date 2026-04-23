// Use require para compatibilidade com execução direta via Node.js
const admin = require('firebase-admin');

// Carrega as variáveis de ambiente do arquivo .env
require('dotenv').config();

// Verifica se as variáveis de ambiente necessárias estão carregadas
const {
  FIREBASE_PROJECT_ID,
  FIREBASE_CLIENT_EMAIL,
  FIREBASE_PRIVATE_KEY,
} = process.env;

if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
  console.error('\x1b[31m%s\x1b[0m', 'ERRO: Variáveis de ambiente do Firebase Admin não encontradas.');
  console.error('Verifique se seu arquivo .env está na raiz do projeto e contém as credenciais corretas.');
  process.exit(1);
}

try {
  // Inicializa o Admin SDK apenas se não houver apps inicializados
  if (admin.apps.length === 0) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: FIREBASE_PROJECT_ID,
        clientEmail: FIREBASE_CLIENT_EMAIL,
        privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
    });
  }
} catch (error) {
  console.error('\x1b[31m%s\x1b[0m', 'Falha ao inicializar o Firebase Admin SDK:');
  console.error(error.message);
  process.exit(1);
}


// Pega o UID do primeiro argumento da linha de comando
const uid = process.argv[2];

if (!uid) {
  console.error('\x1b[31m%s\x1b[0m', 'ERRO: UID do usuário alvo não foi fornecido na linha de comando.');
  console.log('Uso: npm run set-admin -- <UID_DO_USUARIO_AQUI>');
  console.log('Exemplo: npm run set-admin -- AbCdEfGhIjKlMnOpQrStUvWxYz1');
  process.exit(1);
}

// Função assíncrona para definir o custom claim 'role' como 'admin'
async function setAdminClaim(userId) {
  try {
    // Verifica se o usuário existe
    const userRecord = await admin.auth().getUser(userId);
    console.log(`Usuário encontrado: ${userRecord.email} (${userRecord.uid})`);

    // Define o custom claim 'role' como 'admin' para corresponder às regras do Firestore
    await admin.auth().setCustomUserClaims(userId, { role: 'admin' });
    
    console.log('\x1b[32m%s\x1b[0m', `SUCESSO: A permissão de administrador (claim 'role: "admin"') foi definida para o usuário ${userId}.`);
    console.log('\x1b[33m%s\x1b[0m', 'AÇÃO NECESSÁRIA: O usuário precisa fazer logout e login novamente para que as alterações tenham efeito.');

  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', 'ERRO ao definir a permissão de administrador:');
    if (error.code === 'auth/user-not-found') {
      console.error(`O usuário com UID "${userId}" não foi encontrado no projeto Firebase conectado.`);
      console.error('Verifique se o UID está correto e se as credenciais no seu arquivo .env apontam para o projeto certo.');
    } else {
      console.error(error.message);
    }
    process.exit(1);
  }
}

// Executa a função com o UID capturado da linha de comando
setAdminClaim(uid);
