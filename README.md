# Pranzo del 6 dicembre 🎅

App statica (un solo `index.html`) con Firebase Auth (Google) + Firestore in tempo reale.
Nessuna build: si pubblica su Netlify trascinando la cartella.

## 1. Crea il progetto Firebase (gratis, piano Spark)
1. https://console.firebase.google.com → **Aggiungi progetto**.
2. **Build → Authentication → Inizia → Google → Abilita** (scegli un'email di supporto).
3. **Build → Firestore Database → Crea database** (modalità produzione, regione `eur3` o `europe-west`).
4. Scheda **Regole**: incolla il contenuto di `firestore.rules` → **Pubblica**.
5. **Impostazioni progetto (ingranaggio) → Le tue app → Web (</>)** → registra l'app e copia l'oggetto `firebaseConfig`.
6. Incollalo in `index.html` al posto dei valori `INCOLLA_QUI`.

## 2. Pubblica su Netlify
1. https://app.netlify.com/drop → trascina la cartella `pranzo-natale`.
2. Copia l'URL ottenuto (es. `https://nome-casuale.netlify.app`).

## 3. Autorizza il dominio (passaggio che si dimentica sempre)
Firebase → **Authentication → Impostazioni → Domini autorizzati → Aggiungi dominio** → incolla il dominio Netlify (senza https://).
Senza questo, il login Google dà errore `auth/unauthorized-domain`.

## 4. Primo avvio
Accedi, nel menu vuoto premi **Carica il menu del 6 dicembre** (una volta sola).

## Note
- Like o dislike su ogni piatto (tocca di nuovo per togliere) e note per piatto.
- "Lo porto io": più persone possono segnarsi sullo stesso piatto. I piatti [F&D] partono già assegnati a "F&D".
- La chiave Firebase nel codice è pubblica per natura: la sicurezza sta nelle regole.
- Per limitare l'accesso solo ai tuoi 11 invitati, sostituisci la regola con:
  `allow read, write: if request.auth != null && request.auth.token.email in ['a@gmail.com','b@gmail.com'];`

## App installabile (PWA)
Il sito è già una PWA: manifest, service worker e icone sono inclusi.
- **Android/Chrome**: menu ⋮ → *Installa app*.
- **iPhone/Safari**: Condividi → *Aggiungi a Home*.
- Per cambiare logo sostituisci i file in `icons/` mantenendo nomi e dimensioni.
- Se modifichi i file dopo il primo deploy, incrementa `CACHE = "pranzo-v1"` in `sw.js`.

## Aggiornamento automatico del menu
Alla prima apertura dopo il deploy, l'app allinea da sola il database al menu aggiornato (assegnazioni M&E, F&D, M&M, G&E, L, nuovo piatto "Tomini", ordine delle portate). Voti, note e piatti aggiunti dagli utenti restano intatti. Per rifarlo in futuro aumenta `MENU_VERSION` in `index.html`.

## Struttura e velocità
- Pagine separate con barra in basso: **Menu**, **Sondaggi**, **Impostazioni** (anche via `#menu`, `#polls`, `#settings`).
- Cache offline di Firestore e dei file Firebase/font nel service worker: dalla seconda apertura l'app parte quasi subito.

## Lettura veloce del database
- Il menu viene mostrato subito dalla copia salvata sul telefono, mentre Firebase si carica e si sincronizza.
- Firestore usa il rilevamento automatico del long polling (evita i ritardi su reti/iOS che bloccano lo streaming).
- Sondaggi e versione del menu si caricano solo quando servono.

## Diagnostica salvataggio
In alto compare lo stato (Collegamento / Salvataggio / Sincronizzato / Offline). Se una modifica viene rifiutata compare un messaggio chiaro (es. "Permesso negato": ripubblica le regole Firestore). In Impostazioni → Stato trovi account, database e modifiche in attesa.

## Hosting gratuito su GitHub Pages
1. Su github.com crea un repository **pubblico** (es. `pranzo-natale`).
2. *Add file → Upload files*: trascina il CONTENUTO della cartella (index.html, sw.js, manifest.webmanifest, cartella icons…) → Commit.
3. *Settings → Pages → Deploy from a branch → main / (root) → Save*.
4. Dopo 1–2 minuti il sito è su `https://TUOUTENTE.github.io/pranzo-natale/`.
5. In Firebase → Authentication → Impostazioni → Domini autorizzati aggiungi `TUOUTENTE.github.io` (solo il dominio).
