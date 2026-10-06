# Security Workbench v2 architecture package

6 October 2026. Full-scope AWS architecture for OSINT/passive/active reconnaissance, validation, sandbox exploitation, real-world exploitation, credentials and identity, AD/Entra, independent verification, reporting and continual learning with offline model updates.

The full 165-entry classification selects 18 product entries, 4 training/evaluation entries, 1 replacement, 2 development entries, 1 conditional GPU-serving alternative, 13 deferred entries, 2 research references, 1 protocol entry and 123 entries outside this product profile. These counts classify supplied entries; added infrastructure/transitive dependencies and actual model weights remain separate. QDK has a quantum-risk estimation role; optional quantum optimization and deferred PQC interoperability roles are documented separately.

- [Complete architecture](ARCHITECTURE.md): three options, AWS stack, six model roles, M3/M4 exploitation, AD/Entra, quantum assessment, target/twin semantics and premortem.
- [Contracts](CONTRACTS.md): authority, APIs, effects/idempotency, credentials, frontier, training and recovery.
- [27 new repository decisions](REPOSITORY-DECISIONS.md): 7 product/data choices, 2 development choices, 4 deferred and 14 excluded.
- [Full catalog](CATALOG-DECISIONS.csv): all 165 supplied entries, original identities and per-entry decision/source status; not 165 unique installed repos.
- [Full-pool component integration](COMPONENT-INTEGRATION.md): exact selected portions from the 138 earlier and 27 new entries, one executable-product contract and shared data/effect/model boundaries.
- [Implementation ownership and acceptance](IMPLEMENTATION-PLAN.md): Claude/Gemini/Grok work packages, neutral allocation benchmark and qualification evidence.
- [Diagram atlas](assets/diagrams.html): 14 diagrams total: one AWS overview, one workflow and twelve operational sequences, including idempotent dispatch, exploitation/AD, quantum execution, autonomy changes, budget reservation, failure and recovery.
- [Fresh source research](research-agents.md), [security sources](research-security.md), [specialist sources](research-specialized.md), [AWS deployment](research-aws-revision.md), [quantum integration](research-quantum-revision.md).
- [Design validation](DESIGN-VALIDATION.json): document, catalog and diagram review; product qualification remains NOT_RUN.

This package is a source-reviewed architecture and implementation contract, not an executable product, deployment or production qualification. The repository classification covers all 165 supplied entries; source-depth review is selective and the CSV says where inspection was targeted versus inherited from earlier inventory. No product implementation, repository installation, target assessment or model training occurred in this phase. Existing v1 artifacts are preserved. The implementation team must produce built/pinned releases, real integration receipts and operational acceptance evidence before claiming a production deployment.
