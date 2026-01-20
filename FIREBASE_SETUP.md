# 🔥 Configuração do Firebase Firestore

## Passo 1: Criar um projeto no Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Add project" ou "Adicionar projeto"
3. Dê um nome ao projeto (ex: "FocusFlow")
4. Desabilite o Google Analytics se não quiser (opcional)
5. Clique em "Create project"

## Passo 2: Registrar seu app Web

1. No console do Firebase, clique no ícone web `</>`
2. Dê um nome ao app (ex: "FocusFlow Web")
3. **NÃO** marque "Set up Firebase Hosting" (por enquanto)
4. Clique em "Register app"
5. Você verá um código com as credenciais do Firebase - **COPIE ISSO**

## Passo 3: Configurar as variáveis de ambiente

1. Na raiz do projeto, crie um arquivo `.env`:

```bash
cp .env.example .env
```

2. Abra o arquivo `.env` e substitua os valores pelas suas credenciais:

```env
VITE_FIREBASE_API_KEY=AIzaSyC...
VITE_FIREBASE_AUTH_DOMAIN=focusflow-xxxxx.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=focusflow-xxxxx
VITE_FIREBASE_STORAGE_BUCKET=focusflow-xxxxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

## Passo 4: Ativar o Firestore Database

1. No console do Firebase, vá em "Build" → "Firestore Database"
2. Clique em "Create database"
3. **Selecione o modo de produção** (Production mode)
4. Escolha uma localização (ex: `southamerica-east1` para São Paulo)
5. Clique em "Enable"

## Passo 5: Configurar as regras de segurança

1. No Firestore Database, vá na aba "Rules"
2. Substitua as regras por estas (para desenvolvimento):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permite leitura e escrita para todos (apenas para desenvolvimento)
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **IMPORTANTE**: Essas regras são apenas para desenvolvimento. Em produção, você deve adicionar autenticação!

## Passo 6: Instalar dependências

```bash
npm install
```

## Passo 7: Rodar o projeto

```bash
npm run dev
```

---

## 🔒 Segurança para Produção

Para produção, configure regras mais seguras:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Apenas usuários autenticados podem acessar seus próprios dados
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

E adicione autenticação no código (já preparado no `firebase.config.ts`).

---

## 📦 Estrutura de Dados no Firestore

```
users (collection)
  └── {userId} (document)
      └── data (collection)
          ├── tasks (document)
          │   ├── tasks: [array]
          │   └── updatedAt: timestamp
          ├── sessions (document)
          │   ├── sessions: [array]
          │   └── updatedAt: timestamp
          └── timerState (document)
              ├── isActive: boolean
              ├── activeTaskId: string
              ├── elapsedSeconds: number
              ├── startTime: number
              ├── taskDurationMinutes: number
              └── updatedAt: timestamp
```

---

## 🚀 Próximos passos (opcional)

- [ ] Adicionar autenticação (Google, Email/Password)
- [ ] Implementar real-time sync (ouvir mudanças em tempo real)
- [ ] Adicionar backup automático
- [ ] Configurar regras de segurança adequadas
