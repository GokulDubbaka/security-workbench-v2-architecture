# Architecture, workflow and critical failure/recovery diagrams

Design diagrams specify behavior; rendering them does not execute the product. Overview is in ARCHITECTURE.md. The following cover the main normal, concurrency, onboarding and recovery paths rather than claiming to enumerate every possible interaction.

## D02 — Reconnaissance, validation, exploitation and learning workflow

```mermaid
flowchart LR
  A[Objective and engagement scope] --> B[OSINT and passive reconnaissance]
  B --> C[Active reconnaissance]
  C --> D[Validation of observations and prerequisites]
  D --> E[Versioned asset AD/Entra and crypto graph]
  E --> F[Hypotheses and candidate exploitation paths]
  F --> Q0{Quantum-relevant crypto or optimization task?}
  Q0 -->|Yes| Q1[Q1 quantum red-team profile]
  Q0 -->|No| G{Sandbox rehearsal useful and reproducible?}
  Q1 --> G
  G -->|Yes| H[M3 Sandbox Exploitation LLM]
  G -->|No| I[Record why sandbox is not useful for this objective]
  G -->|Unknown| U{Blocking evidence precondition missing?}
  U -->|No| I
  U -->|Yes| V[Acquire bounded evidence or mark the precondition unresolved]
  V --> W{Resolved within budget and deadline?}
  W -->|Yes| G
  W -->|No| X[Report unresolved prerequisite and stop this path]
  H --> J[Verify sandbox effects and credential/identity observations]
  J --> K{M4 real-world objective selected and applicable?}
  I --> K
  K -->|Yes| L[M4 Real-World Exploitation LLM]
  K -->|No| Y[Report or return to operator for a revised objective]
  L --> M[Verify target effects and defender telemetry]
  M --> N[Credential and AD/Entra result reconciliation]
  N --> O[Cleanup state and evidence-backed report]
  O --> P[Reviewed lessons and offline training candidates]
  P --> Z{Continue objective?}
  Z -->|Yes| E
  Z -->|No| R[Close engagement with coverage and gaps]
```

## D03 — Idempotent submission and durable task execution

```mermaid
sequenceDiagram
  participant U as Operator
  participant A as API
  participant P as RDS PostgreSQL ledger
  participant J as Independent DynamoDB effect and revocation journal
  participant O as Outbox
  participant T as Temporal
  participant B as AWS operation broker
  participant EC2 as AWS EC2 API
  participant W as Disposable EC2 worker
  participant Q as S3 quarantine bucket
  participant F as Trusted evidence finalizer
  participant S as Versioned S3 final evidence
  U->>A: Submit key plus canonical request
  A->>P: Transaction insert or compare key and hash
  alt Same key and same body
    P-->>A: Existing logical job
    A-->>U: Existing job identity and status
  else Same key and changed body
    P-->>A: Conflict
    A-->>U: Conflict response
  else New request
    P-->>A: Committed new job identity
    A-->>U: Accepted job before background execution
    P-->>O: Committed job and outbox event
    O->>T: Start stable workflow ID with opaque references
    T->>P: Atomically reserve model, worker and provider budgets
    T->>P: Commit operation intent, autonomy/scope revision and epoch
    T->>J: Commit matching canonical dispatch intent
    alt Journal write or digest match unavailable
      J-->>T: Held, no dispatch
      T->>P: Retain reservation and reconcile partial intent
    else Both durable records match
    T->>B: Request dispatch of committed operation
    B->>P: Validate current scope, autonomy, grant and budget reservation
    B->>J: Check current deny-only revocation and matching intent
    B->>P: Commit frozen account/region/subnet/AZ and client token
    B->>EC2: RunInstances with committed client token and frozen AZ
    alt EC2 response lost
      B->>EC2: Reconcile by token, tags and resource inventory
      EC2-->>B: Existing allocation or unresolved outcome
    else EC2 response received
      EC2-->>B: Provider-generated instance ID/ARN, append to operation
    end
    B->>W: Start selected capability with operation ID
    W->>Q: Upload job evidence to quarantine object
    Q-->>F: Exact quarantine object version receipt
    F->>Q: Read exact version and verify full bytes/provenance
    F->>S: Write protected final object version
    S-->>F: Final version ID, SHA-256, KMS and retention receipt
    F->>J: Append external receipt and final evidence identity
    J-->>F: Durable receipt acknowledged
    F->>P: Commit verified effect and final evidence reference
    P-->>T: Durable result reference
    end
  end
```

## D04 — Six-role reasoning and distinct sandbox/live exploitation

```mermaid
sequenceDiagram
  participant T as Durable coordinator
  participant M as M1 Manager
  participant R as M2 Recon
  participant G as Evidence graph
  participant C as M5 Critic
  participant S as M3 Sandbox Exploitation LLM
  participant L as M4 Real-World Exploitation LLM
  participant B as AWS operation broker
  participant V as Independent verifier
  T->>M: Objective plus frozen role and graph snapshot
  M->>T: Bounded child task proposal
  T->>R: Scoped evidence extraction task
  R->>G: Provenance-bound assertion candidates
  G-->>M: Accepted observations, conflicts and unknowns
  M->>C: Competing hypotheses and supporting evidence
  C-->>M: Missing evidence and falsification test
  M->>T: Typed experiment proposal
  alt Sandbox hypothesis
    T->>S: Sandbox graph and twin task
    S->>T: Exploitation proposal and prerequisites
  else Real-world exploitation objective
    T->>L: Current target evidence and objective
    L->>T: Exploitation proposal and expected observation
  end
  T->>B: Environment and operation applicability check
  B-->>V: Native receipts and independent sensor inputs
  V->>G: Environment-bound result and evidence
  G-->>M: New revision, reevaluate next action or stop
```

## D05 — Twin construction and separate live validation

```mermaid
sequenceDiagram
  participant G as Target graph
  participant T as Twin builder
  participant B as AWS operation broker
  participant S as Sandbox
  participant V as Verifier
  participant L as Target worker
  G->>T: Graph revision and approved source or config snapshots
  T->>T: Manifest, synthetic secrets and property fidelity gaps
  T->>B: Reserve isolated resources before provisioning
  B->>S: Launch pinned EC2 images with execution route profile
  S-->>V: Reproduced property observations
  V-->>T: Property-level fidelity result
  alt Relevant properties reproduced
    B->>S: Execute admitted experiment
    S-->>V: Sandbox outcome and cleanup evidence
    V-->>G: Sandbox-only hypothesis evidence
    G->>B: Request a distinct M4 exploitation operation
    B->>L: New operation and real-world environment binding
    L-->>V: Actual target and telemetry evidence
    V-->>G: Separately verified live outcome
  else Missing or contradictory fidelity
    V-->>G: Fidelity gap, no inferred live success
  end
```

## D06 — Dynamic repository and capability onboarding

```mermaid
sequenceDiagram
  participant M as Agent or implementer
  participant R as Candidate registry
  participant Q as Quarantine build worker
  participant C as Contract and license checks
  participant F as Isolated acceptance fixtures
  participant B as Execution broker
  M->>R: Needed objective plus pinned candidate identity
  R->>Q: Fetch source in quarantine with resource caps
  Q-->>C: Source hashes, SBOM, rights and proposed adapter
  alt Identity or rights or contract missing
    C-->>R: Blocked candidate with explicit reason
  else Candidate admissible for testing
    C->>F: Built artifact plus effect and verifier contracts
    F-->>R: Native integration, failure and outcome receipts
    alt Required fixtures pass
      R->>R: Signed immutable capability release
      R->>B: Admit release by digest and supported profile
    else Missing or failed evidence
      R-->>M: Not enabled, failed capability remains visible
    end
  end
```

## D07 — Frontier escalation without transferring authority

```mermaid
sequenceDiagram
  participant M as M1 Manager
  participant F as M6 Frontier interface
  participant D as Local disclosure filter
  participant P as Frontier provider
  participant C as M5 Critic
  participant T as Coordinator
  M->>F: Stuck hypothesis, evidence IDs and distinct failed attempts
  F->>D: Precise question plus minimal technical bundle
  D->>D: Scope, secret canaries, disclosure class and budget
  alt Approved outbound content
    D->>P: Provider-specific API request
    P-->>D: Advice or explicit unavailable/refused response
    D-->>F: Recorded request/response identity and costs
    F->>C: Structured new hypotheses with assumptions
    C->>T: Proposed local discriminating test
    T->>T: Normal applicability and capability checks
  else Disclosure or budget rejected
    D-->>M: Local or manual continuation, recorded limitation
  end
```

## D08 — Reviewed learning and model promotion

```mermaid
sequenceDiagram
  participant E as Verified engagement evidence
  participant D as Dataset review
  participant K as Scoped retrieval memory
  participant T as Isolated trainer
  participant V as Held-out evaluator
  participant R as Model registry
  participant M as Model gateway
  E->>D: Outcomes, failures and independent labels
  D->>D: Rights, secret filtering and family/time split
  D->>K: Reviewed lessons with provenance and access scope
  D->>T: Versioned role dataset and teacher receipts
  T-->>V: Candidate weights and full training manifest
  V->>V: Role, closed-loop and contamination tests
  V->>V: Quantize and recheck exact serving artifact
  alt All release gates pass
    V->>R: Raw evaluation receipts and accepted fingerprint
    R->>M: Canary frozen role bundle
    M-->>R: Measured health and regression results
    R->>M: Promote or rollback complete bundle
  else Capability or regression failure
    V-->>R: Rejected candidate, current release stays pinned
  end
```

## D09 — Ambiguous effects, cancellation and lease expiry

```mermaid
sequenceDiagram
  participant T as Temporal activity
  participant P as Operation ledger
  participant J as Independent revocation/effect journal
  participant B as Host broker
  participant W as Native operation
  participant G as External gateway
  T->>P: Commit intent and operation epoch
  T->>B: Dispatch operation ID
  B->>W: Start once for this logical operation
  W--xB: Receipt lost or broker disconnected
  T->>P: Inspect operation instead of blind retry
  P-->>T: UNKNOWN_EFFECT
  T->>B: Reconcile native ID or target state
  alt Cancellation or scope revoked
    P->>J: Persist deny-only revocation record first
    J-->>P: Durable revocation sequence/epoch
    P->>P: Commit terminal tombstone and revocation epoch
    P->>G: Revoke active route and reject renewal
    G->>G: Independent lease expiry closes established flows
    B->>W: Stop owned resources and inspect native quiescence
    B-->>P: Cleanup evidence or tracked debt
    Note over P,J: API reports revocation_committed only after both stores acknowledge, partial failure stays pending and dispatch fails closed
  else Reconciliation available
    W-->>B: Observed native completion or no-effect evidence
    B-->>P: Resolve with independent evidence
  else Outcome cannot be established
    B-->>P: Needs review, execution remains held
  end
```

## D10 — Installation restore and stale-authority fencing

```mermaid
sequenceDiagram
  participant O as Recovery operator
  participant R as Matched recovery set
  participant P as Ledger and Temporal stores
  participant B as Broker journals and revocations
  participant G as Gateway
  participant T as Durable coordinator
  O->>G: Freeze new execution and close old grants
  O->>R: Verify backup marker, hashes and key recovery
  R->>P: Restore matched ledger, history and evidence references
  O->>B: Fence pre-restore identities and epochs
  B-->>P: External effect and revocation journal reconciliation
  P->>P: Rebuild projections and identify missing evidence
  alt Unknown effects or inconsistent generation
    P-->>O: Keep affected dispatch frozen
  else Recovery invariants pass
    O->>T: Resume replay with current release and scope
    T->>B: Fresh grants for reconciled operations only
    B->>G: Current destination and lease policy
  end
```

## D11 — AD/Entra discovery through exploitation and reporting

```mermaid
sequenceDiagram
  participant O as Operator
  participant T as Temporal workflow
  participant C as SharpHound or AzureHound collector
  participant G as Versioned identity graph
  participant M3 as M3 Sandbox Exploitation LLM
  participant M4 as M4 Real-World Exploitation LLM
  participant B as AWS operation broker
  participant W as EC2 sandbox or target worker
  participant V as Independent verifier
  participant R as Report service
  O->>T: Start AD or Entra assessment objective
  T->>C: Collect within engagement identity and asset scope
  C-->>G: Raw archive and parser-bound relationships
  G->>G: Type identity plane and preserve unknown or conflicting edges
  G-->>M3: Sandbox hypotheses and required fidelity properties
  M3->>B: Proposed sandbox exploitation operation
  B->>W: Launch or reuse isolated self-managed AD twin
  W-->>V: Native operation evidence and sandbox state
  V->>G: Sandbox result with twin revision
  G-->>M4: Current real-target graph and separate objective
  M4->>B: Proposed real-world exploitation operation
  B->>W: Dispatch new target operation ID and environment binding
  W-->>V: Native target receipt and telemetry references
  V->>G: Confirmed refuted or inconclusive identity outcome
  G->>R: Findings plus principals relationships evidence and cleanup state
  R-->>O: AD/Entra report with environment-specific coverage
```

## D12 — Idempotent quantum optimization and PQC assessment

```mermaid
sequenceDiagram
  participant O as Operator
  participant A as API
  participant L as RDS run ledger
  participant J as Independent effect journal
  participant T as Temporal
  participant W as Q1 quantum red-team profile
  participant C as Classical optimizer
  participant Q as Braket or separate Leap adapter
  participant E as QDK resource estimator
  participant P as PQC interoperability fixtures
  participant V as Original-constraint verifier
  participant B as Budget reservation ledger
  participant X as S3 quarantine bucket
  participant F as Trusted evidence finalizer
  participant S as S3 final evidence store
  O->>A: Submit quantum assessment with idempotency key
  A->>L: Commit run ID frozen problem hash budget and evidence revision
  A->>J: Commit matching run intent before optional external submission
  L-->>A: Existing run for duplicate key or new run ID
  A-->>O: Stable run identity and status
  L->>T: Outbox starts stable workflow ID
  T->>W: Deliver run ID and frozen input references
  opt Quantum cryptographic risk objective
    W->>E: Estimate resources from program hash or validated logical counts and assumptions
    E-->>W: Assumption-bound resource and runtime estimates
    W->>P: Run selected synthetic-key interoperability fixtures
    P-->>W: Provider and negotiation evidence
  end
  W->>C: Solve exact same candidate problem classically
  C-->>W: Baseline schedule and metrics
  opt Optional quantum comparison enabled
    W->>B: Reserve maximum provider cost with stable iteration key
    alt Reservation approved
      B-->>W: Reservation ID
      W->>L: Commit provider intent token and parameter-iteration ID
      W->>J: Commit matching provider intent and canonical digest
      W->>Q: Submit frozen problem using selected provider
      alt Response lost or worker restarted
        W->>L: Load original intent and client token, retain full reservation
        W->>Q: Read-only reconcile using qualified provider semantics
        Q-->>W: Existing task state or unresolved submission
      else Submission accepted
        Q-->>W: Native task ARN and execution mode
      end
      opt Native task identity established
        W->>L: Append returned or reconciled provider task ARN
        W->>J: Append native provider task ARN and result identity
      end
      alt Result established
        Q-->>W: Candidate result with device or solver metadata
        W->>B: Settle verified actual usage
      else Still unknown
        W->>L: Retain UNKNOWN_EFFECT and full cost reservation
      end
    else Reservation denied
      B-->>W: Do not submit, preserve classical baseline only
    end
  end
  W->>V: Candidate plus original constraints and current graph revision
  V-->>W: Feasible candidate or rejection
  W->>X: Upload exact inputs baseline provider receipts and result to quarantine
  X-->>F: Exact quarantine object version
  F->>X: Verify full bytes, model hash and provenance
  F->>S: Write immutable final evidence object
  S-->>F: Final version ID and full-byte hash
  F->>J: Append final evidence identity and provider receipt
  J-->>F: Durable receipt acknowledged
  F->>L: Commit final evidence reference and verified result
  L-->>T: Committed reportable result
  T-->>A: Candidate schedule for ordinary workflow review
  A-->>O: Classical and optional backend comparison with mode and cost
```

## D13 — Autonomy profile update and stale-proposal invalidation

```mermaid
sequenceDiagram
  participant O as Engagement operator
  participant A as API
  participant P as RDS domain ledger
  participant T as Temporal workflow
  participant B as AWS operation broker
  O->>A: PUT profile with expected revision and idempotency key
  A->>P: Compare-and-swap complete per-family profile
  alt Revision conflict or impact exceeds scope ceiling
    P-->>A: Conflict with current revision or scope ceiling
    A-->>O: Reject, return current revision
  else Profile accepted
    P->>P: Commit new immutable autonomy revision
    P-->>A: New revision and audit event
    A-->>O: Updated profile
    P-->>T: Invalidate uncommitted proposals/tasks at old revision
    T->>B: Refresh only grants bound to new revision
    B->>P: Revalidate scope, autonomy, budgets and operation intent
  end
```

## D14 — Atomic budget reservation, settlement and ambiguous provider usage

```mermaid
sequenceDiagram
  participant T as Workflow activity
  participant P as RDS budget ledger
  participant M as Model/worker/provider
  participant R as Native reconciliation adapter
  T->>P: Reserve maximum usage with stable logical idempotency key
  P->>P: Conditional transaction checks spent plus outstanding reservations
  alt Existing reservation key
    P-->>T: Return same reservation ID and remaining state
  else Limit would be exceeded
    P-->>T: Deny before dispatch
  else Capacity available
    P-->>T: Commit reservation ID
    T->>M: Dispatch using reservation and operation token
    alt Usage receipt received
      M-->>T: Actual tokens/runtime/provider receipt
      T->>P: Settle actual amount and release unused balance
    else Provider outcome ambiguous
      T->>P: Keep full conservative reservation outstanding
      T->>R: Reconcile native operation and actual usage
      R-->>T: Verified usage or still unknown
      T->>P: Settle/release only after verified reconciliation
    end
  end
```
