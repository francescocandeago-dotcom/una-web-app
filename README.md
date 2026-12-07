# App Permessi

Applicazione web full stack per la **richiesta e l'approvazione di permessi lavorativi**.
I dipendenti chiedono permessi (ferie, visite mediche, altri motivi); i responsabili li approvano o li rifiutano.

La traccia completa è in [`traccia-esame.md`](traccia-esame.md).

## Architettura

![Architettura: sviluppo con Docker, viaggio di una richiesta HTTP e produzione su VPS](architettura.svg)

L'immagine mostra tre cose:

1. **Sviluppo**: Docker Desktop avvia PostgreSQL e pgAdmin come container dentro un'unica VM Linux leggera (su macOS e Windows; su Linux i container girano direttamente). L'API per ora gira fuori da Docker con `npm run dev`.
2. **Viaggio di una richiesta**: il percorso di `PUT /api/richieste/7/approva` attraverso i middleware e i livelli di `api/src`, fino al database e ritorno.
3. **Produzione su VPS** (ipotesi): firewall, reverse proxy con HTTPS e container in una rete interna, con il database non raggiungibile da Internet.

## Struttura del progetto

Il progetto è un monorepo: backend, database e (in futuro) frontend vivono nello stesso repository, in cartelle separate.

```
app-permessi/
├── docker-compose.yml     PostgreSQL + pgAdmin per lo sviluppo
├── .env.example           variabili per docker compose, da copiare in .env
├── architettura.svg       schema di ambienti, richiesta HTTP e produzione
├── traccia-esame.md       testo della prova
├── api/                   backend: REST API con Express 5 e driver pg
│   ├── server.js          avvio del server e montaggio delle rotte
│   ├── src/
│   │   ├── config/        variabili d'ambiente e pool di connessioni
│   │   ├── routes/        percorsi delle API e middleware di autenticazione e ruolo
│   │   ├── controllers/   leggono la richiesta HTTP e scrivono la risposta
│   │   ├── services/      validazione e regole di business (chi può fare cosa)
│   │   ├── repositories/  query SQL parametrizzate
│   │   ├── middlewares/   log delle chiamate, autenticazione JWT, gestione degli errori
│   │   └── utils/         errori HTTP, password, token, validazione
│   ├── package.json
│   ├── .env.example       variabili d'ambiente da copiare in .env
│   └── mock/
│       └── mock.http      richieste di prova per l'estensione REST Client
├── db/
│   ├── schema.sql         creazione delle tabelle
│   ├── seed.sql           dati di test
│   └── pgadmin/
│       └── servers.json   connessione al database già configurata in pgAdmin
└── docs/
    ├── docker.md                 Docker spiegato: avvio, arresto e ogni voce di docker-compose.yml
    ├── query-seed-richieste.md   spiegazione passo per passo della query che inserisce le richieste
    └── design-pattern-api.md     i design pattern usati nel backend, con esempi dal codice
```

## Requisiti

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Node.js 20 o superiore

## Avvio

### 1. Database

Dalla root del progetto:

```bash
cp .env.example .env     # solo la prima volta, poi compila tutti i valori
docker compose up -d
```

Il file `.env` non ha valori predefiniti: se manca o se manca una password, `docker compose` si ferma con un errore.

Vengono avviati due servizi:

| Servizio   | Indirizzo               | Note                                          |
|------------|-------------------------|-----------------------------------------------|
| PostgreSQL | `localhost:5432`        | database `permessi`, utente `utente_app`      |
| pgAdmin    | http://localhost:5050   | il server "permessi (Docker)" è già configurato |

I dati sono salvati nel volume Docker `pgdata`, non sul disco del computer.

Al **primo avvio**, quando il volume è vuoto, PostgreSQL esegue in automatico:

1. `db/schema.sql`: crea le tabelle
2. `db/seed.sql`: inserisce i dati di test

Agli avvii successivi gli script non vengono rieseguiti e i dati restano quelli del volume.

### 2. API

```bash
cd api
cp .env.example .env     # solo la prima volta, poi compila i valori
npm install
npm run dev
```

Nel file `api/.env` imposta `DATABASE_URL` con la stessa password di `POSTGRES_PASSWORD` del `.env` in root
e `JWT_SECRET` con una stringa casuale di almeno 32 caratteri: senza, il server non parte. Per generarla:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

L'API risponde su http://localhost:3000. Per verificare che raggiunga il database, esegui il login dal file `api/mock/mock.http`.

## Test dell'API con REST Client

Per provare l'API direttamente da VS Code si usa l'estensione **REST Client**.

### Installazione

1. In VS Code apri il pannello Estensioni (`Cmd+Shift+X` su macOS, `Ctrl+Shift+X` su Windows/Linux).
2. Cerca **REST Client** (autore Huachao Mao) e clicca **Installa**.

### Creare un file `.http`

Le richieste si scrivono in file con estensione `.http`, che vanno nella cartella `api/mock/`.
Esiste già [`api/mock/mock.http`](api/mock/mock.http) con una richiesta per ogni endpoint.

Regole di base:

- `@nome = valore` definisce una variabile, che si usa poi con `{{nome}}`;
- `###` separa una richiesta dalla successiva;
- le righe che iniziano con `#` sono commenti;
- la prima riga di ogni richiesta è `METODO URL`, seguita dalle intestazioni;
- il corpo va dopo **una riga vuota**.

Esempio:

```http
@baseUrl = http://localhost:3000/api

### Login (il corpo JSON va dopo una riga vuota)
# @name login
POST {{baseUrl}}/utenti/login
Content-Type: application/json

{
  "email": "mario.rossi@azienda.example",
  "password": "Password123!"
}

### Richiesta autenticata: riusa il token restituito dal login
GET {{baseUrl}}/richieste
Authorization: Bearer {{login.response.body.token}}
```

Sopra ogni richiesta compare il link **Send Request**: cliccalo e la risposta si apre in un pannello a destra.
Con `# @name login` si dà un nome alla richiesta, così le richieste successive possono leggerne la risposta,
per esempio il token con `{{login.response.body.token}}`.


## Comandi utili

| Comando                                | Effetto                                                        |
|----------------------------------------|----------------------------------------------------------------|
| `docker compose up -d`                 | avvia PostgreSQL e pgAdmin                                     |
| `docker compose down`                  | ferma i servizi, i dati restano nel volume                     |
| `docker compose down -v`               | ferma i servizi e **cancella i dati**                          |
| `docker compose down -v && docker compose up -d` | ricrea il database da zero con schema e seed          |
| `docker compose logs -f postgres`      | mostra i log di PostgreSQL                                     |
| `docker compose exec postgres psql -U utente_app -d permessi` | apre una console SQL sul database      |

## Modello dei dati

| Tabella              | Contenuto                                                                    |
|----------------------|------------------------------------------------------------------------------|
| `utenti`             | nome, cognome, email (unica, senza distinguere maiuscole), hash bcrypt della password, ruolo `Dipendente` o `Responsabile` |
| `categorie_permesso` | tipi di permesso (Ferie, Visita medica, ...)                                 |
| `richieste_permesso` | date di inizio e fine, categoria, motivazione, stato `In attesa` / `Approvato` / `Rifiutato`, richiedente, data e autore della valutazione |

Il database fa rispettare alcune regole anche se l'API sbagliasse:

- la data di fine non può precedere la data di inizio;
- una richiesta in attesa non ha data di valutazione né responsabile;
- una richiesta approvata o rifiutata ha sempre una data di valutazione.

## Dati di test

Tutti gli utenti hanno la password **`Password123!`**.

| Utente                          | Ruolo        | Note                                 |
|---------------------------------|--------------|--------------------------------------|
| laura.bianchi@azienda.example   | Responsabile |                                      |
| marco.ferri@azienda.example     | Responsabile |                                      |
| mario.rossi@azienda.example     | Dipendente   | ha una richiesta a cavallo tra ottobre e novembre |
| giulia.verdi@azienda.example    | Dipendente   |                                      |
| luca.esposito@azienda.example   | Dipendente   |                                      |
| sara.colombo@azienda.example    | Dipendente   |                                      |
| paolo.ricci@azienda.example     | Dipendente   |                                      |
| elena.marino@azienda.example    | Dipendente   | nessuna richiesta (elenco vuoto)     |

Le 19 richieste vanno da settembre a dicembre 2026: 11 approvate, 5 in attesa e 3 rifiutate.
Ogni dipendente con richieste ne ha almeno una in attesa, quindi modificabile o eliminabile.

## Stato del progetto

- [x] Ambiente Docker con PostgreSQL e pgAdmin
- [x] Schema del database e dati di test
- [x] Registrazione (`POST /api/utenti/register`) e login con token JWT (`POST /api/utenti/login`)
- [x] Middleware `autentica` che verifica il token JWT e middleware di ruolo `soloResponsabili` / `soloDipendenti`
- [x] Backend organizzato in routes, controllers, services e repositories (`api/src/`)
- [x] Categorie: `GET /api/categorie`
- [x] Richieste: `GET /api/richieste`, `GET /api/richieste/da-approvare`, `GET /api/richieste/:id`, `POST /api/richieste`, `PUT /api/richieste/:id`, `DELETE /api/richieste/:id`, `PUT /api/richieste/:id/approva`, `PUT /api/richieste/:id/rifiuta`
- [x] Strumento per il test dell'API: `api/mock/mock.http` con REST Client
- [ ] Frontend
- [ ] Statistiche per i responsabili (requisito avanzato)
- [ ] Deployment
