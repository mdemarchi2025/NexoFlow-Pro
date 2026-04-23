const admin = require('firebase-admin');
require('dotenv').config();

const {
  FIREBASE_PROJECT_ID,
  FIREBASE_CLIENT_EMAIL,
  FIREBASE_PRIVATE_KEY,
} = process.env;

if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
  console.error('\x1b[31m%s\x1b[0m', 'ERRO: Credenciais do Firebase Admin não encontradas no .env');
  process.exit(1);
}

try {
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

const uid = process.argv[2];

if (!uid) {
  console.error('\x1b[31m%s\x1b[0m', 'ERRO: UID do usuário não fornecido.');
  console.log('\x1b[33m%s\x1b[0m', 'USE A SINTAXE CORRETA: npm run set-admin -- <UID>');
  console.log('Exemplo: npm run set-admin -- EDCvg6STpfcp9ps1Y6bBftvAaMY2');
  process.exit(1);
}

async function setAdminClaim(userId) {
  try {
    const userRecord = await admin.auth().getUser(userId);
    console.log(`Usuário encontrado: ${userRecord.email} (${userRecord.uid})`);

    // 1. Define a claim 'role' como 'admin' no Auth (Segurança Google Cloud)
    await admin.auth().setCustomUserClaims(userId, { role: 'admin' });
    
    // 2. RECUPERAÇÃO DE PERFIL: Força o userType para 'admin' no Firestore
    const db = admin.firestore();
    const userDocRef = db.collection('users').doc(userId);
    
    await userDocRef.set({
        userType: 'admin',
        profileStatus: 'active',
        isAdmin: true,
        updatedAt: new Date().toISOString()
    }, { merge: true });

    console.log('\x1b[32m%s\x1b[0m', `SUCESSO: Permissão de administrador e Perfil Firestore restaurados para ${userId}.`);
    console.log('\x1b[33m%s\x1b[0m', 'AÇÃO: Faça logout e login novamente no app para ativar todas as funções.');

  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', 'ERRO ao tentar definir permissões:');
    console.error(error.message);
    process.exit(1);
  }
}

setAdminClaim(uid);