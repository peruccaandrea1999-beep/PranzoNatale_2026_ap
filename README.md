# Pranzo del 6 dicembre

Applicazione web in **React + TypeScript + Tailwind CSS + Firebase** (Google Auth + Cloud Firestore in tempo reale) per organizzare insieme il pranzo di Natale del 6 dicembre:

- **Menu collaborativo**: vota i piatti, segna in un clic **"Lo porto io"**, aggiungi/modifica portate, lascia note e filtra per portata o stato.
- **Ospiti & Spesa**: conferma presenza (RSVP), numero di persone, allergie/intolleranze, promemoria pantofole, riepilogo raggruppato per persona e copia pronta per **WhatsApp**.
- **Sondaggi**: crea sondaggi in tempo reale, vota, chiudi le votazioni.
- **Pronta per GitHub Pages**: include `base: './'` in `vite.config.ts` e il workflow automatico `.github/workflows/deploy.yml`.

---

## Pubblicazione su GitHub Pages (Procedura consigliata — Automatica)

L'app utilizza Vite e va compilata prima della pubblicazione: grazie al file `.github/workflows/deploy.yml` già incluso nel repository, **GitHub compila e pubblica l'app da solo** ad ogni modifica.

### 1. Carica il progetto su GitHub
1. Vai su [github.com](https://github.com) e crea un nuovo repository (es. `pranzo-natale`, pubblico oppure privato con piano Pro).
2. Carica tutti i file del progetto sul branch `main` (includendo la cartella nascosta `.github/workflows/deploy.yml`, `src/`, `public/`, `package.json`, `vite.config.ts`, `firebase-applet-config.json`, `firestore.rules`, `index.html`).
   - Da terminale:
     ```bash
     git init
     git branch -M main
     git add .
     git commit -m "Pranzo del 6 dicembre"
     git remote add origin https://github.com/TUOUTENTE/pranzo-natale.git
     git push -u origin main
     ```

### 2. Attiva GitHub Pages con GitHub Actions
1. Nel repository GitHub apri **Settings → Pages**.
2. Sotto **Build and deployment → Source**, seleziona **GitHub Actions** (non "Deploy from a branch").
3. Vai nella scheda **Actions** del repository: vedrai partire il workflow **Deploy su GitHub Pages**.
   - Se non parte automaticamente al primo caricamento, clicca su **Deploy su GitHub Pages → Run workflow → Run workflow**.
4. Dopo 1–2 minuti il sito sarà online all'indirizzo:
   `https://TUOUTENTE.github.io/pranzo-natale/`

### 3. Autorizza il dominio GitHub su Firebase (PASSAGGIO OBBLIGATORIO)
Senza questo passaggio il pulsante **Accedi con Google** mostrerà un errore (`auth/unauthorized-domain`) su GitHub Pages.

1. Apri la [Console Firebase](https://console.firebase.google.com) e seleziona il progetto configurato in `firebase-applet-config.json`.
2. Nel menu laterale vai su **Build → Authentication → Settings (Impostazioni) → Authorized domains (Domini autorizzati)**.
3. Clicca **Add domain (Aggiungi dominio)** e inserisci **solo il dominio** senza `https://` e senza il nome del repository:
   ```text
   TUOUTENTE.github.io
   ```
4. Salva. Da questo momento il login Google funzionerà regolarmente sul link GitHub Pages.

### 4. Verifica Database e Regole Firestore
Il progetto usa il database Firestore configurato in `firebase-applet-config.json` (campo `firestoreDatabaseId`) e le regole presenti in `firestore.rules`.

- Se usi il **progetto Firebase già collegato**: le regole sono già pubblicate e il database è già pronto; al primo accesso il menu del 6 dicembre si carica automaticamente.
- Se vuoi collegare un **tuo progetto Firebase personale**:
  1. In Firebase Console abilita **Authentication → Sign-in method → Google**.
  2. Crea un database **Firestore Database** in modalità produzione (es. `europe-west`).
  3. Copia i parametri della tua Web App dentro `firebase-applet-config.json` (se usi il database predefinito di Firebase imposta `"firestoreDatabaseId": "(default)"`).
  4. Nella scheda **Firestore → Regole (Rules)** incolla il contenuto di `firestore.rules`, aggiorna l'email admin se necessario e premi **Pubblica**.

---

## Alternativa: Build manuale in locale

Se preferisci compilare sul tuo computer invece di usare GitHub Actions:

```bash
npm install
npm run build
```

Verrà generata la cartella `dist/` pronta da pubblicare su qualsiasi hosting statico (GitHub Pages da branch `gh-pages`, Netlify, Vercel, Cloudflare Pages).

Per testare in locale prima di pubblicare:

```bash
npm run dev
```

L'app si aprirà su `http://localhost:3000`.

---

## Risoluzione problemi comuni su GitHub Pages

| Problema | Causa | Soluzione |
| --- | --- | --- |
| Pagina bianca su `github.io` | GitHub Pages sta servendo i sorgenti (`main / root`) invece della build di Vite | In **Settings → Pages → Source** seleziona **GitHub Actions** e lancia il workflow `Deploy su GitHub Pages` |
| Errore login Google (`auth/unauthorized-domain`) | Dominio `TUOUTENTE.github.io` non autorizzato | Aggiungi `TUOUTENTE.github.io` in **Firebase → Authentication → Settings → Authorized domains** |
| Errore "Permesso negato" al clic su "Lo porto io" | Regole Firestore non pubblicate sul database attivo | Pubblica il contenuto di `firestore.rules` nella scheda **Regole** del database indicato in `firebase-applet-config.json` |
| Immagini non visibili dopo il deploy | Cache del vecchio Service Worker | Ricarica forzatamente la pagina (Ctrl+F5 / svuota dati sito); il nuovo `index.html` rimuove automaticamente i vecchi Service Worker |

---

## Note sulla sicurezza

- La chiave `apiKey` dentro `firebase-applet-config.json` è un identificativo pubblico lato client previsto da Firebase; la protezione reale dei dati è garantita dalle **Firestore Security Rules** (`firestore.rules`).
- Prima di condividere l'app al di fuori del tuo gruppo di invitati, verifica e personalizza `firestore.rules` (ad esempio restringendo l'accesso a una lista specifica di email autorizzate).
