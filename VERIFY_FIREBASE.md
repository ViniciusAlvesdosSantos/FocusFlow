# 🔍 Como Verificar se os Dados Estão no Firebase

## ✅ Verificações Implementadas:

### 1. **Console do Navegador (F12)**

Abra o Console (F12) e você verá logs em tempo real:

```
🔄 Carregando dados do Firebase...
✅ Tasks carregadas do Firebase: 3 tasks
✅ Sessions carregadas do Firebase: 5 sessions
✅ Timer state carregado do Firebase
✅ Dados carregados do Firebase com sucesso!

✅ Tasks salvas no Firebase: 3 tasks
✅ Sessions salvas no Firebase: 5 sessions
✅ Timer state salvo no Firebase
```

**Se aparecer erro:**
```
❌ Erro ao salvar tasks no Firebase: [erro]
```

### 2. **Indicador Visual na Tela**

No canto superior direito, você verá um badge:

- 🔵 **"Salvando no Firebase..."** → Está sincronizando
- ✅ **"Salvo no Firebase"** → Dados salvos com sucesso
- ❌ **"Erro ao salvar"** → Houve um problema

### 3. **Firebase Console (Mais Confiável)**

1. Acesse: https://console.firebase.google.com/
2. Selecione seu projeto
3. Vá em **"Firestore Database"**
4. Você deve ver esta estrutura:

```
📁 users
  └── 📄 default-user
      └── 📁 data
          ├── 📄 tasks
          │   ├── tasks: [array com suas tarefas]
          │   └── updatedAt: timestamp
          ├── 📄 sessions
          │   ├── sessions: [array com suas sessões]
          │   └── updatedAt: timestamp
          └── 📄 timerState
              ├── isActive: boolean
              ├── activeTaskId: string
              └── ...
```

### 4. **Teste Definitivo**

1. Adicione uma nova tarefa no app
2. Verifique o console → deve aparecer "✅ Tasks salvas no Firebase"
3. **Feche o navegador completamente**
4. Abra novamente
5. Se a tarefa ainda estiver lá → **Está no Firebase!**
6. Se sumiu → Verifique as configurações

---

## 🚫 Como saber se NÃO está usando localStorage:

Abra o Console (F12) → Aba "Application" → "Local Storage" → `http://localhost:3000`

**Antes (localStorage):**
- Você veria: `focusflow_tasks`, `focusflow_sessions`, `focusflow_timer`

**Agora (Firebase):**
- Essas chaves NÃO devem existir
- Se existirem, são apenas cópias antigas

---

## ⚠️ Se não estiver funcionando:

1. Verifique se o arquivo `.env` está preenchido
2. Verifique se o Firestore está ativado no Firebase Console
3. Verifique as regras do Firestore
4. Veja os erros no console do navegador
