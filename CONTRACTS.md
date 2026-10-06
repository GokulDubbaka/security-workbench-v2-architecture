# Security Workbench v2 — integration and state contracts

New API contracts specified for the implementation team. These are not claims that these endpoints already exist. Source adapters use the real native APIs/formats listed in ARCHITECTURE.md. Every protocol/schema is versioned; unknown fields and oversized payloads fail validation.

## C01. Domain versus orchestration authority

PostgreSQL owns engagement/scope and autonomy revisions, logical operation identity, effect state, budget reservations, evidence references, graph assertions and releases. An independently administered deny-only journal owns durable revocation and a matching copy of each dispatch intent; the broker requires both authorities before dispatch. Temporal owns workflow/timer/child-task progression. Neither edits the other's tables. Model agents own proposals only. Workflow display status is a rebuildable projection; only matching current domain-ledger and journal state can authorize an external action.

Job creation commits `(organization, idempotency_key, canonical_request_hash, job_id, outbox_event)` in one transaction. A stable Temporal workflow ID binds organization/job; duplicate start attaches to that existing workflow rather than making a new one. An outbox publisher retries delivery. The workflow never assumes an outbox message grants execution authority. Temporal commands contain opaque IDs, not secret values or large/raw source bodies.

Explicit start policies are `USE_EXISTING` for a running workflow-ID conflict and `REJECT_DUPLICATE` for closed-ID reuse. The durable ledger retains started/terminal job tombstones beyond Temporal history retention. Outbox redelivery checks those tombstones and cannot start a completed logical job after history expiry. A deliberate new run gets a new logical job ID.

Workflow/activity code has a deployment build identity and supported history/schema compatibility recorded in the release. Use a tested Temporal worker deployment/versioning strategy; old histories remain bound to compatible workers. Replay captured histories before rollout and rollback. Continue-As-New carries logical IDs, scope/graph references, budgets and durable task cursor. Never roll back to code that cannot replay the existing history; a migration is an explicit tested workflow transition.

Native policy references: [Workflow ID conflict/reuse](https://docs.temporal.io/workflow-execution/workflowid-runid), [activity retry policies](https://docs.temporal.io/encyclopedia/retry-policies), [worker deployments](https://docs.temporal.io/production-deployment/worker-deployments). Temporal protection after retention expiry requires the separate durable job tombstone.

## C02. Operator API

| Contract | Input and result |
|---|---|
| POST /v2/engagements | Objective, asset ownership/scope bindings, source profiles, impact classes, resource/cost budgets, expiry; immutable engagement ID and initial scope revision |
| POST /v2/engagements/{id}/jobs | Idempotency key + requested objective/capability families; existing or new job ID; changed body with same key is conflict |
| GET /v2/engagements/{id}/autonomy | Current autonomy profile and immutable revision |
| PUT /v2/engagements/{id}/autonomy | Expected current revision + complete per-family profile; compare-and-swap update returns new revision or conflict; invalidates stale proposals/tasks |
| GET /v2/jobs/{id}/events?after=cursor | Only committed organization/engagement-bound events; redelivery possible; stable cursor and event ID |
| POST /v2/jobs/{id}/cancel | Persist deny-only revocation journal record, then ledger tombstone; return `revocation_committed` only after both are durable; report dispatch-stop and cleanup states separately |
| GET /v2/engagements/{id}/graph?revision=n | Facts/hypotheses/unknowns with provenance and sensitivity-filtered secret references |
| POST /v2/engagements/{id}/twin-manifests | Graph revision, source/image references, fidelity assertions and required fixture properties; immutable candidate manifest |
| GET /v2/jobs/{id}/report | Ledger-generated outcome/coverage/cleanup plus verified citations; versioned JSON/HTML/Markdown |
| POST /v2/capability-candidates | Pinned source identity, desired supported objective, usage rights and adapter family; quarantine onboarding job, never immediate enablement |

OIDC roles: scope administrator binds permitted assets/impact ceilings; designated engagement operator manages the autonomy profile within those ceilings; any profile change exceeding an existing ceiling requires the scope administrator to revise the scope. Reviewer promotes findings/lessons as configured; system administrator manages installation/releases. Workload principals use mTLS and short-lived service tokens. Every ID is bound to authenticated organization and engagement at the data boundary; a guessed ID never widens access.

`AutonomyProfile` is an immutable revisioned object with `engagement_id`, `revision`, `updated_by`, timestamp, and one row per capability family: `execution_mode` (`proposal_only|operator_approval|policy_driven`), allowed impact classes, maximum operations/concurrency, and approval rule. `policy_driven` uses the engagement's configured scope and impact ceilings; the profile itself does not grant new assets or capabilities. Every `AgentTask`, proposal, operation intent and grant records the profile revision. A compare-and-swap update invalidates all uncommitted work based on an older revision. This makes autonomy operator-configurable rather than a hidden global model setting.

## C03. Agent task, proposal and challenge

`AgentTask`: task_id, parent_job_id, role, model_bundle_digest, graph_revision, autonomy_profile_revision, objective, visible_artifact_ids, allowed_capability_ids, environment_class, deadline, context/token/tool budget, budget_reservation_ids, disclosure class, schema revision.

`Proposal`: hypothesis_id, alternatives, evidence_ids, assumptions, required_preconditions, predicted_observations, falsification_condition, capability_id, typed_arguments, expected_information_value, probability_basis, impact/cost estimate, stop_condition. Confidence is calibrated evidence metadata, not an ungrounded model probability accepted as truth.

`Challenge`: challenged_claim_id, contradictory/missing evidence, proposed discriminating observation, severity and scope. Child outputs bind the task/graph/model release and cannot set `VERIFIED`. A stale snapshot may be summarized, but execution applicability is checked against the latest relevant revisions.

All role-to-role messages pass through committed task results and outbox events. No direct peer instruction can change global objective, grant credentials or bypass a failed verifier. Bounded fan-out, per-parent budgets and explicit deadline propagation prevent recursive agent spawning.

`BudgetReservation`: reservation_id, engagement/job/task, usage dimension, maximum amount and unit, idempotency key, scope/profile revision, status, actual settled amount and provider receipt. Reserve the maximum expected model tokens, worker/runtime cost, cloud allocation or provider submission before dispatch using an atomic conditional ledger update. A unique key makes retried reservation requests return the same reservation. Settlement records actual usage and releases the unused remainder. An ambiguous paid submission retains its full conservative reservation until native reconciliation establishes usage. Admission compares limits against spent plus outstanding reservations, so parallel workers cannot consume the same remainder.

Persist a model-turn receipt `(task_id, turn_id, call_id, bundle_digest, input_digest, accepted_response_digest, accepted_proposal_id)` before completing its activity. A unique task/turn key selects the first committed valid response; duplicate delivery returns that response. If inference finished but its response was lost, recomputation may cost another call, but cannot create a second accepted decision for that turn. Stale or late responses remain audit artifacts and cannot dispatch a proposal. Continue-As-New uses the committed turn cursor.

Model transport uses PydanticAI slim's public direct model request/provider/message APIs. It does not use an SDK-controlled security tool loop, hosted gateway, hidden fallback or unrelated native tools. Bind the selected provider/model profile to the frozen bundle, disable transparent request retries when they would violate the reserved call budget, and validate/record every returned proposal with the product's own evidence/turn contracts. Profile flags are candidate metadata until exact-endpoint conformance tests pass.

Local compatible endpoints use an explicit pinned profile; do not inherit an OpenAI-family profile just because the transport resembles its API. Direct-request instrumentation is disabled unless an explicitly approved local redacted tracing sink is configured. Streaming output is accepted only after the qualified terminal signal, complete valid schema and citation checks; partial/truncated/disconnected output cannot create a dispatchable proposal. Preserve the existing adapter until equivalent protocol, recovery and disclosure fixtures pass for this extracted component.

## C04. Capability release and native adapter

`CapabilityRelease`: capability_id/version, source/commit, image/binary digest, license/SBOM, input/output schema hashes, product domain, supported environment, required OS/privileges/resources, supported model/tool protocol, effect class, conflict keys, applicable scope/route types, native start/inspect/cancel API, evidence parser, independent verifier, cleanup contract, qualification receipt IDs.

Adapter operations: `preflight`, `plan`, `start`, `inspect`, `cancel`, `collect`, `normalize`, `verify`, `cleanup`, `health`. A tool without inspect/reconciliation for ambiguous effects cannot advertise safe automatic retry for those effects. Native operation/session IDs are persisted. Text CLI output is raw evidence, not a universal success protocol.

Credentials are `credential_ref` values with principal, target and permitted-operation binding. The host broker injects a short-lived secret channel into the selected worker. Sensitive results remain separately encrypted and access-controlled; default agent/report views receive filtered references and observations. Revocation and rotation invalidate pending plans that depend on the old principal.

### Exploitation, credential and identity operations

Every exploitation operation records `domain` (`web|host|network|cloud|ad|entra|binary|other`), `environment` (`sandbox|real_world`), target/principal references, graph, scope and autonomy revisions, objective, capability release, prerequisites, supplied credential references, planned correlation/client tokens and any native operation/session IDs returned by the provider, effect class, evidence IDs, verification observations and cleanup result. Provider-generated IDs can be absent before dispatch and are appended after receipt or reconciliation. An operation can use existing credentials or a separately defined credential-assessment capability. The design does not collapse credential discovery, validation, use, custody and cleanup into a single result field.

M3 sandbox and M4 real-world exploitation are separate role identities in task receipts and reports. They may share the common operation schema, but results retain their environment and graph revision. A sandbox result never gets relabeled as a real-world result. The operator selects engagement autonomy and impact settings; those are stored as engagement configuration and can be changed by the authorized operator, with a new revision invalidating stale proposals. The role names and capability domains express product functions; the infrastructure's custody and recovery choices are implementation controls.

## C05. Operations, fencing and idempotency

Operation identity is stable across attempts. `operation_id` binds job, capability release, normalized arguments, target/resource identity and observation generation. Each transport/worker attempt has a new `attempt_id`; native tool IDs and worker resource IDs bind to that logical operation. A requested fresh observation receives a new generation; completed stale results are not reused as fresh measurements.

Effect classes:

- PURE: repeat-safe computation over immutable input; bounded retry.
- OBSERVATION: may create traffic/cost; repeat only when profile permits and freshness/budget checks pass.
- VERIFIED_IDEMPOTENT: retry only with the external system's documented idempotency/reconciliation contract.
- MUTATING_OR_UNKNOWN: dispatch after committed intent; ambiguous completion enters UNKNOWN_EFFECT; automatic replay disabled until reconciliation resolves it.

Lifecycle: CREATED → READY → CLAIMED → INTENT_COMMITTED → DISPATCHED → COLLECTED → VERIFIED/FAILED; uncertainty → UNKNOWN_EFFECT → RECONCILING → resolved or NEEDS_REVIEW. Cancellation is terminal for dispatch; cleanup has its own pending/running/complete/failed state and may continue after cancellation.

Before launch, both PostgreSQL and the independent journal durably commit the same canonical intent digest, target/resource binding, operation epoch, autonomy/scope revisions and reserved budget IDs. The broker verifies matching records, current revocation epoch, fencing grant and budget reservation immediately before dispatch. Partial writes never dispatch: reconcile the missing store or mark the intent held. A crash after receipt loss requires native read-only inspection or target-state verification. Neither Temporal retry nor queue redelivery makes an arbitrary external effect exactly once.

For AWS EC2 allocation, persist account, Region, subnet/AZ, launch parameters and client token before `RunInstances`. The planned launch token and resource binding exist before submission; AWS-generated instance IDs/ARNs may not. Append returned provider IDs after the response, or recover them through token, stable tags and resource inventory after a lost response. Token idempotency is zonal when placement is specified, so retrying the same token in another AZ can create a second instance. Reconcile before proposing a new allocation. EC2 allocation deduplication does not make a target-side exploitation operation exactly once. [EC2 idempotency](https://docs.aws.amazon.com/ec2/latest/devguide/ec2-api-idempotency.html).

Configure mutating/unknown dispatch activities with one attempt, explicit start-to-close/schedule-to-close deadlines and no transparent transport/native-client retries. Use separately retryable bounded read-only reconciliation activities. Every activity entry inspects the ledger first: return a committed outcome, reconcile an uncertain operation, or dispatch only a fresh authorized intent. Bounded retries for pure/observation activities still recheck scope and budgets.

Conflict locks are keyed to the affected target/resource, not a single global mutex. Lease renewal uses monotonic local expiry and bounded clock-skew checks. Initial grant target is 30 seconds, renewed every 10 seconds; failed renewal closes the externally enforced route, including established sessions. These are implementation/test targets. An old attempt cannot complete or renew a newer epoch. Cancellation commits a durable tombstone which late signals cannot clear.

Epochs fence broker authority and receipts; an ordinary target does not understand them. An active/UNKNOWN older attempt quarantines its target/resource conflict keys until native termination, target quiescence or reconciliation is proven. Lease expiry alone does not release that quarantine or permit a competing mutating operation. User cancellation exposes `revocation_committed`, `dispatch_stop_pending` and `dispatch_stopped` independently; physical cessation requires acknowledgment or the verified lease boundary, not just the API response.

`dispatch_stopped` means broker dispatch and its controlled routes stopped. Previously initiated native or target-side computation has a separate `native_quiescence` state; gateway closure or lease expiry does not prove that computation terminated. That evidence is required before releasing conflicting operations.

Local owned-resource teardown can proceed after cancellation with a dedicated host lifecycle identity. Target-side cleanup is a separate effect with a pre-bound operation ID, narrowly defined current scope/credential authority and reconciliation contract. If that authority is revoked or unavailable, record cleanup debt; cancellation is not an implicit authorization exception.

## C06. Evidence, graph and verifiers

Workers upload to an S3 quarantine bucket and return an exact bucket/key/version receipt. A trusted finalizer reads that exact version, verifies the full bytes against the worker manifest, checks size/type/provenance policy, computes SHA-256, writes the final protected object, and confirms the final object version/hash/KMS metadata. Only then may the ledger commit the final bucket/key/version ID, full-byte SHA-256, KMS key and retention metadata. Quarantine pointers are never reportable evidence. Crashes between final-object and ledger-reference commits leave a recoverable orphan, not a false finding. Missing/tampered referenced evidence blocks verification. Record source request, route, times, parser release, native outcome, exit status, partial output and collection health; parser normalization preserves original bytes.

Assertion IDs bind provenance and schema. Graph writes are append-only assertions with supersession/refutation events; identity merges have reversible provenance. Native graph import IDs and graph revisions are tracked. A BloodHound projection can be rebuilt from compatible raw archives; arbitrary exporter/importer versions cannot be mixed.

Verifier result: claim_id, verifier_release, environment, input_artifact_ids, independent observation IDs, coverage/health, result `confirmed|refuted|inconclusive|unsupported`, limitations and cleanup state. Verifier service credentials cannot dispatch new assessment tools or change scope. The critic LLM can request a check, not substitute for it.

A verifier may request only admitted read-only verification capabilities through the same broker, with its distinct principal and current target/scope/route/budget grant. It has no direct unrestricted target-network path. Native/target checks are recorded as verification operations; immutable fixture oracles require no external grant. Verification authority cannot create a new assessment operation or bypass a revoked destination.

## C07. Frontier bridge

Input bundle binds task/graph versions, minimal evidence excerpts with citations, hypotheses, exact failures and resource/runtime constraints. The local filter strips secrets and identifying material according to the engagement's disclosure class, records approved outbound content, and applies cost/deadline limits. Requests never include management credentials or evaluator-only answers.

Output records provider/model identity returned, API request ID, response digest, token/cost usage, suggested assumptions and new hypotheses. Advice requiring unsupported capabilities enters onboarding or an unavailable result. Do not transform a provider refusal into a bypass attempt. Provider outage leaves local/manual workflows available within released capabilities.

## C08. Twin and route contracts

Twin identity binds manifest digest, graph revision and property-level fidelity. Launch reserves resource identities before provisioning; failure closes network first, destroys owned resources where possible and leaves tracked cleanup debt. Sandbox and live grants use distinct namespaces. Promotion means approving an experiment candidate for separate live validation, never copying a sandbox success verdict.

Route profile binds direct/WireGuard/proxy/RDP-host vantage, DNS behavior, IPv4/IPv6, destination scope, credentials and health requirements. Resolve and validate destination at connect time; redirects and subsequent connections are checked too. A VPN/proxy outage cannot trigger a direct-route fallback. Route changes create new observation provenance. RDP session state is not proof that an assessment operation ran.

For a proxy route, an out-of-guest scoped relay constructs CONNECT/SOCKS requests itself; workers cannot connect to the proxy endpoint or issue arbitrary tunnels. Bind the logical destination, resolution mode and numeric address where the protocol supports it. A firewall observing an encrypted proxy tunnel cannot independently prove the remote forwarding destination. Strong target-IP enforcement requires an admitted controlled/trusted proxy with enforceable destination policy and observable forwarding. Arbitrary third-party proxies may have only an explicitly limited logical-destination profile; combinations needing unprovable final-destination enforcement fail admission.

WireGuard scope checks apply to inner destinations before encapsulation; outer routing admits only the configured VPN endpoint. A supplied RDP worker needs an independently controlled egress boundary for the strong compromised-worker guarantee. Without it, record the weaker trust assumption and limit the supported profile rather than claiming equivalent isolation.

## C09. Dataset and model release

Dataset manifest binds source rights/consent, hashes, transformations, secret filtering, independent labels, teacher identity, target-family split and excluded oracle material. Candidate model release binds exact weights, adapters, tokenizer/template, runtime and quantization, role profile, context/resource envelope and raw evaluation receipts.

Promotion requires schema/tool correctness, domain task completion, calibrated abstention, evidence precision, prompt-injection and secret-disclosure tests, closed-loop recovery, quantized regression and capacity checks. Canary binds a frozen role release; rollback restores the prior complete bundle. Existing engagements remain on their pinned bundles unless explicitly restarted or migrated with a recorded version transition.

## C10. Event, backup and recovery contract

Domain events have stable IDs and per-engagement committed ordering; publish after commit. Consumers deduplicate. A sequence allocated before commit does not prove commit order; stream ordering uses a transactionally locked engagement event cursor. Queue messages contain references, never the raw secret-bearing artifact.

The selected independent journal is a DynamoDB table in a separately administered AWS security account with point-in-time recovery, independently retained audit export and a role unavailable to workload workers. Its rows are deny-only revocations and canonical dispatch intents; it is not a second general-purpose domain database. Persist the revocation journal row first. Then commit the PostgreSQL tombstone. Return `revocation_committed` only when both writes are acknowledged. If the journal write fails, report cancellation pending and block new dispatch while retrying; if the journal succeeds but PostgreSQL fails, the broker's journal check still denies dispatch and reconciliation repairs the ledger. If the journal is unavailable, fail closed and do not claim committed cancellation. Restore remains frozen until the journal and ledger are compared, journal revocations reapplied, and current grants reissued. Back up the domain ledger, Temporal history stores, evidence generation, model/capability manifests and key-recovery metadata. A recovery marker identifies the matched set. Backup RPO never authorizes replaying effects whose receipt was lost.

Before dispatch the independent journal durably retains the canonical intent digest plus encrypted recoverable intent envelope, target/resource binding, client token/correlation IDs, optional already-known native IDs, artifact references and narrowly defined cleanup contract. Append provider-generated native IDs/ARNs after a successful response. If that response is lost, reconcile using client token, provider request identity, stable tags or native inventory; do not pretend the provider ID was known before launch. This permits reconciliation of an operation whose ledger row was lost inside the backup interval without reconstructing it from an LLM summary. Missing journal/intent/evidence blocks affected dispatch; do not invent a result or release its conflict quarantine.

## C11. Quantum optimization and cryptographic assessment contract

`QuantumAssessmentRun` binds `run_id`, parent engagement/job, objective revision, graph/evidence/autonomy revisions, frozen candidate experiment IDs, current eligibility results, integer-scaled cost/coverage/dependency/conflict/resource constraints, solver profile, deadline, budget reservation and reproducibility inputs. OR-Tools CP-SAT (`ortools.sat.python.cp_model`) is the concrete classical baseline. Record integer scale factors, rounding bounds, overflow validation, model hash, version, seed, worker count, time limit, status, objective, best bound and gap. The solver returns no candidate for `UNKNOWN`, `INFEASIBLE` or `MODEL_INVALID`; `FEASIBLE` is explicitly not optimal. An optional Braket QAOA or distinct D-Wave Leap CQM adapter returns a candidate assignment; the service validates feasibility against the original constraints and current graph/autonomy revision before passing a schedule back to the ordinary workflow.

Each provider submission has matching PostgreSQL and independent-journal intent records before send, per iteration, exact problem/circuit hash, stable submission token where supported, account/region, provider, device ARN, correlation ID, native task/run ID appended after provider response or reconciliation, solver mode (`classical|quantum_simulator|QPU|hybrid`), shots, costs and timestamps. A worker restart reads the intent and reconciles provider state. If the native task outcome cannot be established, retain an unknown state and do not silently create another paid task or release its budget reservation. Verify the provider's idempotency-token lifetime and behavior as part of adapter qualification. D-Wave Leap and Amazon Braket are different provider routes.

Results retain the classical baseline, candidate solution, original-constraint check, quality gap, wall-clock/queue/runtime, actual or estimated cost, raw measurement/result references and solver provenance. A simulator result is not a QPU result. A hybrid solver is labeled hybrid. A QPU result is not evidence of quantum advantage without reproducible paired comparison on the intended workload.

`CryptoResourceEstimate` binds algorithm/problem parameters, key or protocol inventory reference, exact Q#/circuit/oracle program hash or validated logical-resource counts, resource-estimator release, domain-validity checks, physical-qubit/error-correction/runtime assumptions, output range and sensitivity analysis. An inventory row alone cannot establish an executable oracle or physical-resource estimate. It is a computational estimate, not recovered target key material. `PQCFixtureRun` binds test implementation/provider versions, synthetic key/certificate IDs, test endpoints, negotiated algorithms, conformance result and transcript references. These outputs are reported alongside, but remain distinct from, exploitation findings.
