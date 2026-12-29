# Glossary

Domain terms use the Italian name from the UI, with the English name used in code. Entries marked _(to confirm)_ were inferred from translations and route names and need an owner's check. Name modules with these terms (for example "the Installments and beneficiaries module"), not with the names of the files that implement them.

## Domain

| Term (UI)                 | In code                   | Meaning                                                                                                                        |
| ------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Ente                      | Organization              | Public administration managed in the back-office; has sub-units, operators and integrations.                                   |
| Sottounità                | SubUnit                   | Structural unit of an Organization, identified by unique code and name; operators are assigned to it.                          |
| Operatore                 | Operator                  | Back-office user of an Organization; can be assigned to sub-units.                                                             |
| Integrazione              | Integration               | Connection of an Organization to external systems: API keys, PDND clients and e-services, pagoPA products (IO, Stampa avvisi). |
| Posizione debitoria       | Debt position             | Amount owed to an Organization, made of installments.                                                                          |
| Rata                      | Installment               | Single payable part of a Debt position.                                                                                        |
| Beneficiario              | Beneficiary               | Party that receives the payment of an Installment.                                                                             |
| Tipologia di debito       | Debt type                 | Catalog category of what is owed; a Debt type org is a Debt type enabled for an Organization.                                  |
| Pagamento spontaneo       | Spontaneous form          | Payment started by the debtor without a prior Debt position.                                                                   |
| Accertamento              | Assessment                | Accounting record of revenue to be collected, with code and description per chapter; has its own registry.                     |
| Anagrafica                | Registry                  | Reference data.                                                                                                                |
| Ricevuta telematica       | Telematic receipt         | Receipt of a payment made through pagoPA.                                                                                      |
| Tesoreria                 | Treasury                  | Treasury data imported for reconciliation.                                                                                     |
| Classificazione           | Classification            | Result of reconciling payments with treasury data; can be exported.                                                            |
| Rendicontazione           | Reporting                 | Payments reporting flows and their detail.                                                                                     |
| Tassonomia                | Taxonomy                  | Official collection taxonomy used to classify Debt types .                                                                     |
| Conservazione             | Conservation              | Long-term preservation of documents.                                                                                           |
| Flusso                    | Flow                      | File-based import or export run, uploaded and downloaded through p4pa-fileshare.                                               |
| Client SIL / Servizio SIL | ClientSil / OrgSilService | Clients and services of the organization's local information system (SIL) that call the platform.                              |

## Systems

- **BFF**: [p4pa-pu-bff](https://github.com/pagopa/p4pa-pu-bff), the only backend this app calls for domain data.
- **Fileshare**: [p4pa-fileshare](https://github.com/pagopa/p4pa-fileshare), file upload and download for Flows.
- **Selfcare**: identity provider; its id token is exchanged for an access token through the BFF.
- **Extra module**: extension in `src/extra/` owned by another team and shipped with the app when present.

## Architecture

- **Module**: anything with an interface and an implementation (a function, a hook, a folder).
- **Interface**: everything a caller must know to use a module, including its rules and errors.
- **Deep / shallow**: a deep module hides much behind a small interface; a shallow one has an interface nearly as complex as its implementation.
- **Seam**: place where behaviour can change without editing in place; the `api/` modules are the seam to the backend, `@extra/index` the seam to extensions.
- **Adapter**: implementation behind a seam (an `api/<domain>` module adapts the generated client).
- **Locality**: a change or bug stays inside one module.
- **Leverage**: many call sites gain from one module.
- **Deletion test**: if deleting a module only moves its complexity to callers, the module was shallow.
