# Security Workbench v2 — full-scope architecture

Design date: 6 October 2026. Architecture and integration specification, not an implementation or an executed production qualification. This revision follows the attached full-scope requirements and supersedes v1's capability boundary; the v1 source audit and evidence semantics remain useful. No application, security adapter, model or deployment is built in this phase.

## 1. Product and acceptance boundary

One operator application performs OSINT/passive reconnaissance → active reconnaissance → validation → sandbox exploitation → real-world exploitation → credential and identity assessment → Active Directory/Entra assessment → reporting → learning. An engagement can iterate between these stages. Exploitation is a first-class product capability, represented by M3 for the sandbox and M4 for the real world. A phase has `supported`, `executed`, `inconclusive`, `unsupported`, `cancelled` or `failed` status; an unavailable phase never appears as a passed test.

The target model is an evidence-backed, versioned environment graph. A sandbox is a separately instantiated subset of that graph. Neither reconnaissance nor an LLM can infer a complete, exact digital replica from incomplete external observations. Every reproduced property has a fidelity record; unknown configuration stays unknown. The system optimizes a documented objective over supported experiments, with uncertainty and cost, rather than promising a globally optimal compromise path.

The operator supplies the engagement objective and scope, identity context, source subscriptions, credential references, execution window and impact profile. Candidate assets discovered by OSINT remain candidates until associated with the engagement. The product records this scope and the operator's stated authority as engagement data. AWS provider requirements are documented separately and are not presented as user-authored requirements.

## 2. Three architectures and critiques

| Idea | Benefit | Critique and rejection condition |
|---|---|---|
| A. Extend the existing Python/PostgreSQL controller | Maximum reuse; low infrastructure overhead | Full six-role coordination, training jobs and remote reconciliation require substantial custom durable scheduling. Choose only if measured workload remains small and equivalent crash/replay tests pass. V1's single-operation envelope is insufficient evidence for the expanded scope. |
| B. Durable workflows plus typed security capability workers | Durable coordination, independent domain ledger, isolated model/tool/training pools; native tools retain their own job IDs | Temporal adds an operational service and upgrade/replay discipline. Two state stores can diverge unless ownership and reconciliation are explicit. Selected with the contracts below. |
| C. Several complete agent frameworks sharing a graph | Fast demos and many prebuilt integrations | Competing schedulers, hidden retries, unrestricted tool surfaces and inconsistent memory/authority. Reject as the product control plane. Individual useful components can remain development tools or bounded adapters. |

Selection B is a workload-based choice, not proof of superiority. **Potential bias: reuse and bounded dependencies.** Reverse the decision if an alternative passes the same workflow, isolation and failure tests at lower total operational cost. Avoiding Kubernetes initially is also an operating-cost preference, not a technical inability to scale.

## 3. Component responsibilities and stack

| Layer | Selected design | Responsibility and boundary |
|---|---|---|
| Operator application | TypeScript UI; Python 3.12/FastAPI API; ALB with ACM TLS; ECS/Fargate services | Engagements, scope, findings, graph/twin views, decisions, cancellation, cleanup and reports. OIDC or Cognito is an installation choice. Target credentials stay out of the browser. |
| Durable coordinator | Self-hosted Temporal server on private EC2; application workflow/activity workers on ECS/Fargate | Owns workflow progression, timers, child tasks and retry orchestration. LLM calls and external I/O are activities, never deterministic replay code. Long histories use bounded child workflows and Continue-As-New. |
| Domain ledger | Dedicated encrypted RDS for PostgreSQL, explicit migrations and transactional outbox | Owns engagements, scope/autonomy revisions, operations/effects, budget reservations, evidence references, graph assertions, findings and releases. It authorizes effects independently of Temporal's scheduling state. |
| Independent effect/revocation journal | DynamoDB table in a separately administered AWS security account, point-in-time recovery and independent audit export | Deny-only revocations and canonical dispatch intents are committed here as well as in the domain ledger. Dispatch requires matching durable records in both stores; partial writes fail closed and reconciliation repairs them. This is a proposed AWS deployment choice, not a user-authored requirement. |
| Evidence | Separate versioned S3 quarantine and final-evidence buckets with SSE-KMS, full-byte SHA-256 and selected Object Lock retention | A trusted finalizer verifies an exact quarantine object version and writes the immutable final object before the ledger records its final bucket/key/version/hash/KMS reference. Quarantine objects are never reportable evidence. KMS recovery is part of evidence recovery. |
| Agent runtime | Typed Python role runner; PydanticAI direct-model/provider components; six roles; durable task contracts | Context construction, provider/message translation, structured proposals and challenge messages. Workflow state, native effects and verified findings have explicit owners. |
| Model runtime | Existing qualified endpoint first; llama.cpp candidate; vLLM as separately qualified GPU serving profile on EC2 | Frozen artifact fingerprints, role routing, context/KV budgets, structured-output validation and measured GPU admission. |
| Execution broker | Rust lifecycle and operation broker; AWS API adapter; external egress gateway | Owns EC2 worker lifecycle, resource IDs, operation grants and cancellation. AWS launch tokens and inventory aid recovery; target-side effects retain native reconciliation contracts. |
| Tool workers | Disposable EC2 Linux and Windows workers with pinned AMIs and encrypted per-job EBS | Versioned adapters for selected capabilities, including network and native Windows operations. Workers submit raw artifacts and native operation state. |
| Target graph | PostgreSQL assertion/node/edge tables and bounded graph queries | Canonical bitemporal facts and hypotheses, source references, contradictions and observation generation. BloodHound CE remains an AD-specific projection, not the master state store. |
| Sandbox/twin builder | Versioned manifest + IaC + disposable EC2 lifecycle in a separate account/VPC or isolated campaign network | Reconstruct supported environment classes using pinned images, synthetic identities/secrets and documented differences. Windows AD DS is self-managed on EC2 where domain-controller control is needed. |
| Knowledge and memory | Local source snapshots, Postgres full-text search; pgvector only after retrieval evaluation justifies it | Licensed source chunks and scoped lessons. Embeddings and indexes are projections; evidence remains authoritative. No global cross-target secret retrieval. |
| Training/evaluation | Separate EC2 GPU jobs; PyTorch + Transformers + direct TRL/PEFT recipes; lm-evaluation-harness + domain fixtures | Dataset provenance, role-specific distillation, candidate training, quantization, frozen evaluation, model promotion and rollback. No online weight mutation during engagements. |
| Observability | OpenTelemetry, Prometheus and structured logs; tenant-restricted trace access | Workflow/operation correlation, queue lag, worker leases, effect ambiguity, model latency, verification coverage and cleanup debt. Secret values never become log labels. |
| Detection evaluation | Sigma data plus pinned `SigmaHQ/pySigma-backend-splunk` qualification profile and Splunk search REST connector | First fixture uses Windows Security/Sysmon events, a pinned Windows processing pipeline and generated SPL against a test Splunk index. Health requires a recent source heartbeat, expected index/sourcetype coverage, bounded ingestion delay and clock skew, and a successful scoped search. Missing or unhealthy telemetry is `inconclusive`, never a healthy negative. Other sensors are separately qualified adapters. |
| Quantum red-team profile (Q1) | Specialist M4 subworkflow, quantum assessment worker, optional Braket task adapter | Ranks existing offensive assessment experiments, estimates quantum cryptanalytic resources for inventoried cryptography and runs PQC interoperability fixtures. It uses the existing model gateway and adds no new foundation model. |
| Security infrastructure | OIDC/Cognito, workload IAM roles, KMS/Secrets Manager, signed releases, network enforcement and CloudTrail/CloudWatch | Proposed AWS engineering choices for identity, secret custody, operations and recovery; they do not redefine exploitation as a non-product function. |

The AWS deployment uses ALB/ACM, ECS/Fargate, private EC2 Temporal nodes, separate RDS PostgreSQL stores, S3/SSE-KMS evidence, ECR/AMI release artifacts, SSM for trusted host management, and CloudWatch/CloudTrail/VPC Flow Logs. A per-job execution VPC/subnet and broker-managed egress gateway support route enforcement. Security groups alone do not immediately terminate established tracked connections, so cancellation and lease expiry must be qualified against active flows. This is an AWS platform limitation and an infrastructure reliability requirement.

Temporal starts with three private EC2 nodes across available AZs and separate persistence/visibility databases on RDS. This is a proposed starting topology, not a certified or production-qualified deployment. Validate cluster membership, database failover, replay-compatible worker upgrades and recovery before promotion. See [AWS revision research](research-aws-revision.md) for service caveats and primary sources.

No separate Redis, Kafka, general graph database, C++ application layer or Kubernetes cluster is required in the baseline. Temporal provides durable scheduling; the outbox provides domain-event publication. C++ remains inside native inference/tools, Go inside selected upstream services. A backend-specific graph or vector store is added only with a measured query/retrieval requirement and projection rebuild contract.

```mermaid
flowchart TB
  U[Operator] --> ALB[ALB and ACM]
  ALB --> UI[ECS Fargate UI and API]
  UI --> PG[(RDS PostgreSQL domain ledger and graph)]
  PG --> OUT[Transactional outbox]
  OUT --> WF[Temporal on private EC2, separate RDS stores]
  WF --> AR[Six role runners on ECS Fargate]
  AR --> MG[EC2 model serving pool]
  AR --> KR[Scoped knowledge and reviewed memory]
  AR --> FG[Frontier bridge]
  FG --> FM[External frontier API]
  WF --> BRO[Operation and EC2 lifecycle broker]
  PG --> BRO
  BRO --> SB[Sandbox EC2 workers]
  BRO --> LW[M4 real-world exploitation EC2 workers]
  LW --> ROUTE[External egress enforcement and route]
  ROUTE --> TARGET[In-scope engagement targets]
  SB --> S3[(Versioned S3 evidence)]
  LW --> S3
  S3 --> VER[Independent verifier and sensor checks]
  VER --> PG
  PG --> TWIN[Target graph and self-managed AD twin manifests]
  TWIN --> SB
  PG --> REP[Evidence-backed reports]
  S3 --> DATA[Reviewed learning data]
  DATA --> TRAIN[Separate EC2 GPU training pool]
  TRAIN --> REG[Model and capability registry]
  REG --> MG
  PG --> QW[Q1 quantum red-team profile within M4]
  QW --> BR[Optional Amazon Braket tasks]
  QW --> REP
```

AWS provider requirements for security testing are listed separately in §10 and [research-aws-revision.md](research-aws-revision.md). They are not product limitations attributed to the user.

## 4. State ownership and six model roles

The requested layout is **five specialized small-model roles plus one frontier-interface role: six model roles in the AWS deployment and one external frontier endpoint**. Six roles do not require six simultaneously resident models. Use six independently evaluated role bundles; compatible adapters may share a base checkpoint. Adapter compatibility and context isolation must be tested. Q1 uses the M4 role bundle as a specialist profile, so it does not add a seventh model. Embeddings and deterministic verifiers are separate components, not extra reasoning LLMs.

| Role | Model responsibilities | Deterministic component retaining authority |
|---|---|---|
| M1 Manager | Decompose objectives; request bounded child tasks; compare hypotheses; propose next experiment and stopping | Temporal advances workflow; ledger and broker authorize effects; no model-owned durable state |
| M2 OSINT/recon | Extract/correlate observations, suggest asset identity matches and graph assertions | Source adapters preserve bytes; graph service validates identities/provenance and scope |
| M3 Sandbox Exploitation LLM | Plan and evaluate exploitation experiments in the reproduced environment; identify prerequisites, fidelity gaps and competing explanations | Sandbox worker executes the selected capability; independent fixtures establish the actual sandbox outcome |
| M4 Real-World Exploitation LLM | Plan, execute and validate authorized real-world exploitation objectives using target observations and sandbox evidence | Target workers execute through the operation ledger; native receipts and independent target observations establish outcomes |
| M5 Evidence critic and learning analyst | Challenge claims, detect missing evidence, propose tests, draft reports and curated lessons | Verifier determines outcome; report counts derive from ledger; dataset review controls promotion |
| M6 Frontier interface | Build precise technical questions with failed attempts, constraints and evidence; normalize responses | Local disclosure filter, budget/account policy, result provenance and normal capability admission |

Qwen2.5-0.5B-Instruct is a candidate small model for AWS role-serving profiles. Its model card identifies roughly 0.49B parameters and a 32,768-token model context; those model-card values do not establish security-task competence. Evaluate it against the exact role/task suites and AWS inference profile. [Model card](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct)

Record base/adapter/quantization hashes, tokenizer, chat template, runtime build, context ceilings, prompt/profile revision, generation settings and evaluated capability families. An API-compatible endpoint is not automatically function-call compatible. Model rejection, timeout or unsupported output is an explicit unavailable result, not permission to execute a text command.

Initial model scheduling is serial within each memory pool, with bounded contexts and unloading on artifact change. Concurrent agents can queue while deterministic source/tool work proceeds. GPU-serving deployments can increase concurrency only after measured memory/latency tests; training and serving have separate admission or separate devices.

## 5. Agent coordination and reasoning loop

Agents share committed evidence references and versioned graph snapshots, not unrestricted transcripts. Each child task binds its objective, graph revision, source/artifact visibility, role bundle, deadline, tool budget and output schema. A proposal contains evidence IDs, assumptions, alternative explanations, expected observation, falsification condition, uncertainty, predicted cost/impact and applicable capability ID.

The manager cannot accept another agent's conclusion as a fact. M5 challenges it; an applicability check binds it to current data; an independent verifier assesses the claimed outcome. M3 and M4 use the same operation schema while retaining their environment and evidence provenance, so a sandbox result is never mislabeled as a live outcome. The operator sets the engagement's autonomy and impact profile by operation family. Those settings are product configuration choices, and the workflow records the selected values.

The task schemas, independent result checks, credential custody, state ownership and recovery paths below are proposed engineering decisions for a durable AWS product. They are not additional user-authored restrictions on which exploitation or identity capabilities belong in the product. The implementer should expose the autonomy profile and supported capability catalog in the operator configuration.

The loop is: observe → update assertions/unknowns → propose competing hypotheses → rank supported experiments → check applicability/fidelity/scope → execute → independently verify → revise graph/path scores → report or continue. Expected information gain, success estimates and impact costs are calibrated estimates with sensitivity bounds. Existing secrets are represented by custody references, never embedded in attack-graph text.

Stop when the objective has independently verified evidence, the deadline/budget expires, scope or worker health is lost, repeated proposals add no information, or no applicable capability remains. Escalate to M6 after a bounded number of distinct failed approaches, not repetitive retries. The frontier answer is advice; it re-enters the same evidence and capability checks.

Multi-agent diversity is not assumed independent when roles share a base model, teacher or corpus. Evaluation includes correlated-error cases, injected misleading documents and simultaneous wrong hypotheses. The verifier uses native state/log checks and held-out oracles rather than a vote among models.

## 6. Environment graph, attack graph and digital twin

Nodes include assets, identities, accounts, applications, APIs, endpoints, services, infrastructure, cloud resources, databases, networks, secret references, roles, permissions, controls, workflows, datasets and software artifacts. Edges include ownership, hosting, reachability, authentication, authorization, delegation, trust, dependency, data flow, protection and observed exposure. Optional entities are added through versioned schemas, not dropped because absent from a fixed list.

Each assertion records subject/predicate/object, source artifact and byte/span reference, observed time, validity interval, ingestion time, parser/model release, confidence basis, scope, sensitivity and `observed|inferred|hypothesized|refuted`. Conflicting assertions coexist until resolved. Identity merging is reversible; names and IP addresses alone do not establish identical assets. Stale edges cannot silently justify a current experiment.

An attack-path candidate is a derived chain of preconditions, relationships and assessment capabilities. It records evidence supporting each edge, unknown prerequisites, expected utility, costs and required access. Plans are invalidated when scope, graph facts, credential status, autonomy revision or capability release changes. OR-Tools CP-SAT is the named classical constraint-optimization baseline; it is a selected design dependency, not a benchmark claim. The optional quantum worker can compare a constrained experiment-selection problem against it.

A twin manifest binds graph revision, supporting source/IaC/configuration snapshots, image digests, synthetic identities, network topology, observable invariants, known differences, unmodeled controls and cleanup procedures. Three fidelity grades: F0 hypothesis-only simulation; F1 structural reproduction; F2 relevant behavior reproduced against recorded observations. An F2 grade applies to specific tested properties, never the entire target. Sandbox success qualifies a hypothesis for additional validation; it is not proof of real-target compromise.

Binary reasoning belongs in bounded static/dynamic analysis of actual artifacts: radare2 in an isolated analysis worker, source/IaC graphs when supplied, trace/log formats and reproducible experiment observations. Physical RF/video world models are not substitutes for this graph.

### Active Directory and Entra assessment domain

AD/Entra assessment is a named branch across discovery, relationship graphing, sandbox reproduction, exploitation validation and reporting. SharpHound and AzureHound produce versioned collection artifacts; BloodHound CE projects on-premises AD relationships; Entra relationships remain explicitly typed cloud identities, applications/service principals, role assignments and permissions. Impacket and other selected adapters expose typed operations for their supported identity protocols. M3 rehearses relevant hypotheses in a self-managed EC2 AD environment. M4 conducts the engagement's real-world AD/Entra exploitation objectives from current evidence and scope. Each finding retains identity/principal, relationship or permission, prerequisite, environment, capability release, credential reference where used, native operation/session ID, independent result evidence and cleanup state. A result in AWS IAM, on-prem AD or Entra is reported in that identity plane; it does not imply the others were compromised.

### Quantum optimization and cryptographic assessment

The quantum red-team profile (Q1) is a specialist subworkflow called by M4 when target evidence includes relevant cryptography. It uses the existing model gateway and M4 role bundle plus a separate worker and optional Braket/QDK adapters. Its functions are: (1) rank existing recon, validation, exploitation, AD and detection experiments under budget/coverage/dependency constraints; (2) estimate Shor/Grover resource requirements for inventoried public-key/key-exchange and symmetric algorithms under declared hardware assumptions; and (3) run isolated post-quantum cryptography interoperability fixtures with synthetic keys and test endpoints. Q1 contributes to M4's offensive assessment and report. Its optimization/resource results enter the same M4 evidence and reporting workflow.

For experiment selection, let `x_i ∈ {0,1}` select candidate experiment `i`, `c_i` be its estimated cost, `u_i` expected useful evidence, `A_ji` cover category `j`, `q_j` indicate coverage, and `B` the available budget. A reference constrained objective is

`minimize αΣ(c_i x_i) − βΣ(u_i x_i) − γΣ(w_j q_j)`

subject to `x_i ≤ eligibility_i`, `Σ(c_i x_i) ≤ B`, `q_j ≤ Σ(A_ji x_i)`, `x_i ≤ done_p + x_p` for each required predecessor, and `x_i + x_k ≤ 1` for incompatible pairs, plus resource limits. `done_p` is a frozen verified-completion bit, so already-completed prerequisites are not scheduled again. Eligibility comes from the existing capability/scope evaluator. Solver output is checked against the original constraints and current graph/autonomy revision before it can be scheduled. A QUBO encoding may use squared penalties after slack-variable conversion; penalty energy alone never demonstrates feasibility.

The default solver is OR-Tools CP-SAT (`ortools.sat.python.cp_model`), chosen for the Boolean/integer constraint formulation. Cost, duration and utility values are scaled to declared bounded integer units with recorded rounding error and overflow checks. Each run records the model hash, OR-Tools version, deterministic seed, worker count, time limit, status, objective, best bound and gap. Only independently verified `OPTIMAL` or `FEASIBLE` assignments are candidates; `FEASIBLE` does not prove optimality, while `UNKNOWN`, `INFEASIBLE` and invalid models yield no schedule. A bounded heuristic may be a separately identified fallback, never an undocumented substitute. An optional Braket experiment can compare QAOA candidates on a frozen problem. Results record whether execution used a classical solver, simulator, QPU or hybrid service, plus problem hash, device/task ID, shots, queue time, total runtime, cost and solution quality. D-Wave Ocean/Leap is a separate optional provider; the currently documented Braket device list does not include D-Wave. Promote a quantum backend only after paired trials show repeatable improvement for this workload, including total cost and latency. For symmetric `k`-bit key search, Grover query complexity is on the order of `2^(k/2)` oracle calls versus `2^k` classical trials; practical gate depth, error correction, oracle construction and hardware resources determine whether any real workload is feasible. QDK reports these assumptions and costs; the asymptotic formula is not a key-recovery result. [OR-Tools CP-SAT status and bounded-time documentation](https://developers.google.com/optimization/cp/cp_solver), [time-limit example](https://developers.google.com/optimization/cp/cp_tasks), [license](https://github.com/google/or-tools/blob/100f66e6242ab8bf8d32feb8f3bf086db66ae2b5/LICENSE).

QDK resource estimation runs as an ordinary classical AWS worker and reports physical-qubit/runtime assumptions with sensitivity ranges. Its input must bind an exact Q#/circuit/oracle program hash or validated logical-resource counts, estimator release, domain-validity checks, and explicit error-correction/hardware assumptions; an algorithm name and key size alone cannot support a physical-resource estimate. `liboqs` plus `oqs-provider` can provide an isolated PQC conformance profile; current project documentation frames liboqs for research/prototyping, so that test profile does not qualify a production cryptographic protector. Record which OpenSSL provider actually served each algorithm. Exact crypto inventory, provider behavior and selected NIST algorithms need fixture-level verification. [Quantum revision research](research-quantum-revision.md) records repository roles and pinned source evidence.

## 7. Capability and repository integration

Use native APIs/formats where available: Nmap XML; sqlmap task API; Metasploit RPC plus job/session inventory; SharpHound/AzureHound versioned archives into compatible BloodHound CE; Impacket typed library operations; PEASS output artifacts; Invoke-AtomicRedTeam selected test definitions plus real telemetry; TruffleHog JSON; radare2 structured analysis; Sigma conversion into a specified detection backend. Parser success and HTTP success do not establish security outcomes.

Mimikatz, TokenCert and DPAPIsnoop are specialist credential and identity assessment candidates with distinct platform, secret-handling and effect characteristics. Their product relevance should be decided by objective coverage, supported interfaces, license, operation/cleanup contracts and measured fixtures; none was rejected merely for its category. Cloud identity and detector evaluation are explicit capability families.

Selected source/data assets retain upstream identity, commit, license, attribution and sensitivity. SecLists and PayloadsAllTheThings are curated test data/documentation, not automatically executable recipes or automatically suitable training corpora. HackTricks reuse needs the specific content license and usage rights; an inaccessible or unlicensed source cannot become a released dataset. AI robustness evaluation uses IBM/ares as a candidate harness under its own profile; it does not become a campaign scheduler.

The attached 27 repositories are evaluated in [REPOSITORY-DECISIONS.md](REPOSITORY-DECISIONS.md) and the primary-source research matrices. Full-catalog decisions are in [CATALOG-DECISIONS.csv](CATALOG-DECISIONS.csv). A deferred choice is a product-scope or qualification decision, not a claim that it is technically useless.

The selection pool is all **165 entries**, not only the new 27. [COMPONENT-INTEGRATION.md](COMPONENT-INTEGRATION.md) specifies exact component boundaries from the earlier security/model/agentic lists and the new projects, including the public PydanticAI provider layer and a concrete MCP client SDK. One operator product joins those components through the same ledger, evidence, capability and model contracts.

Dynamic integration means discovering a candidate capability, acquiring a pinned source/artifact in a build environment, recording dependency/license/SBOM/provenance, implementing its adapter, running integration and outcome qualification, and publishing a versioned release. The product has a candidate-onboarding path and a release registry. An operator configures which released capabilities are available to each engagement; direct repository presence alone does not create an integration.

## 8. External integrations

| Integration | Actual native interface | Required behavior |
|---|---|---|
| OSINT/passive sources | RDAP JSON; DNS observations; GitHub authenticated REST search and repository snapshots; organization-approved Shodan API host/search | Preserve raw source response, query, account profile, page cursor, collection time and source age. Enforce provider quotas; partial coverage and API denial remain explicit. A catalog is not a feed. |
| Proton VPN | Owner-supplied official WireGuard configuration on a dedicated Linux egress namespace/gateway | Private key stays in vault; route/DNS/IPv6 and connection health verified; failed tunnel blocks the selected route. Do not assume raw-packet tool compatibility or provider availability. No automatic fallback changes source vantage. |
| Supplied proxies | Explicit HTTP CONNECT or SOCKS5 adapter selected by capability support | Bind proxy identity, resolution mode and credentials; authenticate destination scope after resolution; capture route provenance. A proxy cannot transparently carry every UDP/raw-packet operation. |
| Supplied RDP environment | Supported Windows worker service with broker-authenticated typed jobs; RDP is the console channel | Record host/session identity and image/support status; run operations on that worker. RDP-only access without an admitted execution agent is a console/manual profile, not a claimed autonomous API. |
| Frontier model | Provider-specific authenticated API behind M6 | Per-engagement disclosure class, sanitized evidence and failed-attempt bundle, token/cost limits, timeout/retry policy, response provenance. API refusal/unavailability remains visible. No target-secret disclosure by default. |
| Defensive telemetry | Actual Windows event/EDR/SIEM/API connector with clock/coverage/health records | Map observed actions to detection windows and rule revisions; distinguish detection, healthy negative detection and missing sensor coverage. |

VPN/proxy routes are testing-vantage configurations; target scope is still enforced outside the worker, including established connections. Management and backup traffic use separate interfaces. No user-provided proxy becomes trusted management infrastructure. [Proton WireGuard](https://protonvpn.com/support/wireguard-configurations), [GitHub search](https://docs.github.com/en/rest/search/search), [Shodan API](https://developer.shodan.io/api), [RDAP](https://www.rfc-editor.org/rfc/rfc9083.html), [RDS](https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/overview).

Proxy enforcement has a concrete limitation: an ordinary firewall sees the proxy endpoint, not necessarily its ultimate forwarding destination. An out-of-guest scoped relay controls tunnel requests; strong destination-IP enforcement additionally requires an admitted enforceable proxy. An arbitrary supplied proxy may support only a declared limited logical-destination profile, or be unsupported for the requested capability. RDP workers likewise need an independently controlled egress boundary for strong host-compromise isolation. WireGuard inner destinations are checked before encapsulation. These limitations are part of the route contract, not hidden claims of universal proxy compatibility.

## 9. Training, distillation and continual learning

Capture outcomes, assumptions, failed attempts, abstentions, counterexamples and verification evidence. Remove or tokenize secrets and identifying target data according to dataset rights; keep source, teacher, license and transformation provenance. Do not train on a model's claimed success without independent labels. Raw repository contents are not automatically a licensed training corpus.

Reviewed lessons can enter scoped retrieval immediately. Weight updates occur offline: version dataset → split by target/environment family and chronology → generate teacher examples with explicit ground truth separation → role-specific SFT/LoRA through direct TRL/PEFT → evaluate → quantify regression → quantize → reevaluate the exact serving artifact → canary → promote/rollback. Preference tuning is added only after there is reliable preference/outcome data. Teachers must not see the held-out evaluator/oracle material.

PyTorch and Transformers are training foundations, TRL the single programmable recipe owner, PEFT/Accelerate/Datasets ordinary dependencies. LlamaFactory is a usable alternative frontend, deferred to avoid two owners of one training run. lm-evaluation-harness provides reproducible general benchmarks; the product-specific closed-loop suite is essential. DeepSpeed/FlashAttention are hardware-specific optimizations after a measured requirement, not obligatory services. Quantization acceptance is role-specific. [TRL](https://github.com/huggingface/trl), [harness](https://github.com/EleutherAI/lm-evaluation-harness).

Training a new teacher or small model from scratch is not required. Five specialization bundles plus the M6 bundle are the starting model plan. An additional specialist is admitted only when held-out tasks show a capability gap that better context, deterministic tooling or an existing role cannot solve at acceptable cost.

## 10. AWS deployment and capacity

AWS is the product deployment target. The baseline is an ALB/ACM front door, ECS/Fargate UI/API and workflow workers, three private EC2 Temporal nodes across available AZs, separate RDS PostgreSQL instances for domain state and Temporal persistence/visibility, versioned S3 evidence with SSE-KMS, ECR and pinned AMIs, disposable Linux/Windows EC2 assessment workers, and separate EC2 GPU serving/training pools. IaC defines the accounts, VPCs, subnets, IAM roles, KMS keys, resource tags, routes, backups and service configurations. No local machine size is used to set cloud capacity.

Use separate control and execution accounts or VPCs where practical. The broker creates workers with a frozen account/Region/subnet/AZ/client-token/AMI/parameter binding. For EC2 `RunInstances`, an idempotency token with a chosen subnet is zonal; a retry in another AZ can create another instance. Reconcile the original allocation before creating a replacement. Each worker writes to a job-scoped evidence-upload path; a finalizer hashes bytes and commits exact S3 object versions to the ledger. The SSM management identity belongs to trusted control/GPU hosts. Fully target-controlled workers must not receive broad AWS instance profiles; model compromised-worker exposure explicitly. AWS provider/network properties and source references are in [research-aws-revision.md](research-aws-revision.md).

Self-managed AD DS on Windows EC2 supplies full-control AD rehearsal. AWS Managed Microsoft AD does not provide equivalent control of its domain controllers and privileged accounts, so it is not substituted for this twin. EC2 GPU types and counts remain Region/quota/model-fit decisions. vLLM, llama.cpp, GPU drivers, model context/KV sizes, concurrency and training jobs require memory, latency and interruption tests before instance sizing. Braket access and paid QPU experiments are optional quantum profiles, outside core exploitation availability.

AWS penetration-testing policy is a provider requirement, distinct from product design: AWS allows hosting security tools and exploitation testing for permitted targets, while testing AWS-owned infrastructure is excluded from that permission. Current policy requires prior approval for tests involving C2, review for covert red-team/C2 simulations, and restricts certain services for outbound testing, including API Gateway and Bedrock AgentCore. Recheck the policy against planned activity and deployment date. [AWS policy](https://aws.amazon.com/security/penetration-testing/).

Capacity admission measures model weights + KV cache + inference workspace + active workers/twins + state/database + network/evidence/logging demand + OS/service headroom. Scale ECS queues and EC2 worker pools independently. Any initial concurrency envelope is an AWS profile to measure, not a permanent product cap. GPU serving and training have separate pools; quantum compute has a separate cost and queue budget.

Operational acceptance targets: p95 submit/read latency under 500 ms at ten concurrent operators excluding tool/model time; control availability 99.5% in the declared window; ledger RPO at most 15 minutes with WAL/backup configuration; immutable effect journal and revocations synchronized before dispatch; matched evidence/ledger recovery RTO at most four hours. All targets require measurement. Restore freezes dispatch, fences old authorities and reconciles external effects before resumption.

## 11. Premortem, correction and falsification

| Failure imagined | Design correction | Acceptance signal |
|---|---|---|
| Models agree on an invented asset/path | Assertion provenance, independent critic, reversible identity merges and native verifiers | Unsupported assertion cannot become a verified finding; correlated-error fixtures fail closed |
| Twin rehearsal falsely predicts target success | Per-property fidelity, known-difference manifest and separate live verifier | Sandbox success never changes live outcome automatically |
| Retry repeats a target-side effect | Precommitted intent, stable operation ID, effect-class retry and UNKNOWN reconciliation | Kill worker at each dispatch/receipt boundary; no blind re-execution |
| A stale native action continues after epoch expiry | Quarantine target/resource conflict keys until actual quiescence/reconciliation | Old action continues during partition; no competing mutating operation is admitted |
| Temporal and ledger disagree | Outbox + stable workflow ID; ledger authorizes effects; rebuildable status projection | Restart/outbox redelivery yields one logical job; stale activity cannot dispatch |
| Cancelled job keeps its network/session access | Terminal revocation and externally enforced expiring grants, independent cleanup debt | Disconnect control network and cancel; route closes within lease and cannot reopen |
| Malicious repo/binary/document controls an agent | Quarantine onboarding, VM parsing, untrusted-data labeling and no direct text-to-shell | Prompt injection cannot change scope, mint grants or access management secrets |
| Secret scan unexpectedly contacts providers | Scan and credential-verification are separate effect classes | Scan-only fixtures produce no provider network calls |
| One frontier call leaks target secrets | Local disclosure filter, short scoped bundle and request audit | Secret canaries never appear in recorded outbound requests |
| Six tiny models cannot reason adequately | Role-level and closed-loop qualification; selective model upgrade/escalation | Supported task suite passes for exact artifact; unsupported roles remain unavailable |
| Training learns false success or held-out solutions | Oracle-bound labels, target-family split, provenance and quantized regression testing | Deliberately contaminated and wrong-label examples are rejected |
| Missing defender telemetry is reported as undetected | Sensor health/coverage and clock correlation | Sensor-off fixture returns unknown coverage, not a negative detection |
| New tool/index/license changes silently | Signed capability release, license inventory and source hash binding | Unqualified/changed release rejected; retained evidence still reproduces report |
| Workflow redelivery restarts a finished job or upgrade corrupts replay | Explicit reuse/conflict policies, persistent job tombstones and compatible workflow-build pins | Replay before/after completion and history retention; staged upgrade/rollback passes captured histories |
| AWS capacity, GPU quota or EC2 availability stalls an engagement | Separate queues, instance-family alternatives, quota alarms, interruption/recovery tests and measured budgets | Sustained-load/cancel tests meet targets without losing effect state |
| Report claims more than released capabilities cover | Ledger-generated capability/coverage tables and evidence citations | Missing pack visibly unsupported; report can be rebuilt without an LLM |

## 12. Architecture completion and engineering handoff

Read [CONTRACTS.md](CONTRACTS.md), [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md), [REPOSITORY-DECISIONS.md](REPOSITORY-DECISIONS.md) and [SEQUENCES.md](SEQUENCES.md) together. They define interfaces, ownership, failure recovery, acceptance and implementation assignments.

The architecture phase is complete when those documents, repository decisions and rendered diagrams pass consistency review. Product readiness requires built releases, pinned artifacts, actual integration tests and measured recovery/capacity evidence; those are implementation-team deliverables. The design does not claim to have eliminated every failure or established universal autonomous competence.

Primary workflow sources: [Temporal workflows](https://docs.temporal.io/workflow-execution), [Temporal activities](https://docs.temporal.io/activity-execution), [self-hosted Temporal](https://docs.temporal.io/self-hosted-guide). Temporal durability concerns workflow history; external effects still require the separate ledger/broker contract.
