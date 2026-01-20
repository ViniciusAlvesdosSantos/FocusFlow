# 🚀 Guia Rápido - Firebase Firestore

## ⚡ Instalação Rápida

### 1. Instale o Firebase
```bash
npm install firebase
```

### 2. Configure o Firebase Console

1. Vá para: https://console.firebase.google.com/
2. Crie um novo projeto
3. Adicione um app Web
4. Copie as credenciais

### 3. Crie o arquivo .env

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_FIREBASE_API_KEY=sua-chave-aqui
VITE_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu-projeto-id
VITE_FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 4. Ative o Firestore

No Firebase Console:
- Vá em "Firestore Database"
- Clique em "Create database"
- Escolha "Production mode"
- Selecione uma região

### 5. Configure as regras (temporário)

Nas regras do Firestore, cole isto:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

### 6. Reinicie o servidor

```bash
npm run dev
```

---

## ✅ Pronto!

Agora seus dados serão salvos no Firebase Firestore automaticamente! 🎉

### O que mudou:

- ❌ **Antes**: Dados salvos no navegador (localStorage)
- ✅ **Agora**: Dados salvos na nuvem (Firebase)

### Benefícios:

- 🌐 Acesse de qualquer dispositivo
- 💾 Backup automático
- 🔄 Sincronização em tempo real
- 📊 Dados nunca são perdidos

---

## 📝 Próximos passos

Leia o arquivo `FIREBASE_SETUP.md` para configurações avançadas de segurança.
