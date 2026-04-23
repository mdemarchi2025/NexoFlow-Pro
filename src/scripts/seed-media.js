
const admin = require('firebase-admin');
const { FieldValue } = require('firebase-admin/firestore');
require('dotenv').config();

// --- CONFIGURAÇÃO ---
// UID do anunciante ao qual a mídia será associada.
const ADVERTISER_ID = '90LC4pAXG8ezNmRcA5Xpx3vVAPg2'; 
// Nome do arquivo no Firebase Storage.
const FILE_NAME = 'nexoflow_a7639 2.png';
// Nome que você quer dar para o criativo na plataforma.
const CREATIVE_NAME = 'Logo NexoFlow (Teste)';
// --- FIM DA CONFIGURAÇÃO ---


// Inicialização do Firebase Admin SDK
try {
  if (admin.apps.length === 0) {
    const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;
    if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
      throw new Error('As variáveis de ambiente do Firebase Admin não estão configuradas.');
    }
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: FIREBASE_PROJECT_ID,
        clientEmail: FIREBASE_CLIENT_EMAIL,
        privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
      storageBucket: `${FIREBASE_PROJECT_ID}.appspot.com`
    });
  }
} catch (error) {
  console.error('\x1b[31m%s\x1b[0m', 'Falha ao inicializar o Firebase Admin SDK:', error.message);
  process.exit(1);
}

const db = admin.firestore();
const storage = admin.storage();

async function seedMediaFile() {
  console.log('Iniciando o script para adicionar metadados da mídia...');

  try {
    // Construir a referência do arquivo no Storage
    const bucket = storage.bucket();
    const filePath = `advertisers_media/${ADVERTISER_ID}/${FILE_NAME}`;
    const file = bucket.file(filePath);

    // 1. Verificar se o arquivo existe no Storage
    const [exists] = await file.exists();
    if (!exists) {
      console.error('\x1b[31m%s\x1b[0m', `ERRO: O arquivo "${filePath}" não foi encontrado no Firebase Storage.`);
      console.log('Verifique se o ADVERTISER_ID e o FILE_NAME estão corretos no script.');
      return;
    }
    console.log('Arquivo encontrado no Storage. Obtendo metadados...');

    // 2. Obter metadados do arquivo (URL pública, tamanho, tipo)
    const [metadata] = await file.getMetadata();
    const publicUrl = file.publicUrl();

    // 3. Preparar o documento para o Firestore
    const mediaCollectionRef = db.collection(`users/${ADVERTISER_ID}/media`);
    const newMediaDoc = mediaCollectionRef.doc(); // Gera um novo ID

    const dataToSave = {
      id: newMediaDoc.id,
      name: CREATIVE_NAME,
      url: publicUrl,
      path: filePath,
      size: Number(metadata.size),
      type: metadata.contentType.startsWith('video') ? 'video' : 'image',
      displayMethod: 'standard',
      includeQrCode: false,
      advertiserId: ADVERTISER_ID,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      createdBy: ADVERTISER_ID, // Simula que o próprio anunciante criou
    };

    // 4. Salvar os metadados no Firestore
    await newMediaDoc.set(dataToSave);
    
    console.log('\x1b[32m%s\x1b[0m', 'SUCESSO! Metadados da mídia foram salvos no Firestore.');
    console.log(`ID do Documento: ${newMediaDoc.id}`);
    console.log('Acesse a página do repositório de mídia do anunciante para ver a imagem.');

  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', 'ERRO ao executar o script:', error);
  }
}

seedMediaFile();
