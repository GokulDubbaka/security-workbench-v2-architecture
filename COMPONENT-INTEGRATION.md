# Component extraction from the full 165-entry pool

The selection pool is **27 + 138 = 165 supplied entries**. The product does not require 165 installed repositories. Selection is by required component and native interface, not by assigning every project a service. Upstream package/API reuse is preferred to copying disconnected source files; any extraction/fork retains license notices, dependency closure, tests and update ownership.

`CATALOG-DECISIONS.csv` covers every supplied entry. This document specifies the selected component boundaries and how they form one tool. A source-based design choice is not a measured claim that it is the best implementation in all circumstances.

## 1. One executable product contract

The implementation team delivers one **Security Workbench** release: one installer/management CLI, browser application, engagement API, capability registry, model registry and evidence-backed job/report interface. Operators create an objective and see graph, hypotheses, experiments, results and cleanup in the same application. Native tool consoles are not prerequisites for completing a supported workflow.

The release has separately isolated processes/VMs underneath that entry point because models, untrusted binaries, privileged host control and training have different trust/resource requirements. That separation does not create separate operator products or separate campaign owners. Development tools are outside the shipped assessment runtime.

Planned CLI contracts: `doctor`, `start`, `stop`, `run`, `status`, `cancel`, `reconcile`, `report`, `capability-admit` and `model-promote`. Each calls the versioned API/contracts, respects identity and returns the same durable IDs as the UI. These commands are implementation requirements, not a claim that an executable was produced in the design phase.

## 2. Security components from the earlier 28 entries

| Source | Extract/reuse boundary | Unified input/output | Lifecycle owner |
|---|---|---|---|
| Nmap | Native scanner plus existing validated bounded XML parser | Target/profile/route → raw scan artifact, completion/coverage and service observations | Broker operation ledger; discovery is not a vulnerability verdict |
| sqlmap | Native task API and supported request-scoped operations | Request evidence/profile → native task ID, results and independently verified claim | Broker tracks task, effect state and cleanup |
| Metasploit Framework | Native RPC, admitted module/check profiles and job/session inspection | Capability/arguments → native job/session IDs and target outcome receipts | Native framework owns its session internals; ledger owns engagement/effect/reconciliation |
| BloodHound CE, replacing Legacy | Compatible identity graph ingestion/query component | Versioned collection archive → AD-specific relationships with provenance | Projection service; canonical cross-domain assertions remain in PostgreSQL |
| SharpHound | Compatible Windows collection component | Directory/scope profile → archive/hash/schema and collection coverage | Windows worker with bounded credential/grant profile |
| AzureHound | Tenant-bound Azure/Entra collection component | Cloud scope/credential reference → collection artifact and identity relationships | Cloud collector operation; denies implied permission from an observed tenant name |
| Impacket | Selected typed protocol library operations | Operation-specific arguments/credential reference → native protocol evidence | One admitted adapter per effect/verification contract |
| PEASS-ng | OS-specific local enumeration/configuration evidence | Host/local scope → preserved output and grounded assertion candidates | Worker profile; output alone does not prove an exploitable condition |
| Invoke-AtomicRedTeam | Selected execution harness functions | Test-definition revision/profile → native test results plus independent detector observations | Detection test operation; atomic-red-team definitions are a separately pinned dependency |

Mimikatz, TokenCert and DPAPIsnoop are credential and identity assessment candidates with distinct platform, data-handling and effect behavior. Their inclusion is decided by supported objectives, interfaces, licensing and acceptance results. They are not dismissed because they are offensive or credential-focused; their adapters need explicit effect, credential-reference and cleanup records.

## 3. Model lifecycle components from the earlier 15 entries

| Source | Selected component | Place in the unified system |
|---|---|---|
| PyTorch | Tensor/autograd/device execution | Isolated training/evaluation worker; actual accelerator build selected by measured fit |
| Transformers | Model/tokenizer/configuration and serialization | Role training/reference compatibility; export artifact provenance |
| TRL | Direct programmable SFT/post-training recipe ownership | One recipe owner per role training job; PEFT/Accelerate/Datasets are ordinary dependencies |
| lm-evaluation-harness | Supported benchmark task/backend execution and raw result collection | General regression layer plus the mandatory product-specific closed-loop suite |
| llama.cpp | Compatible GGUF inference and serving | Candidate EC2 model-serving runtime if it matches model and concurrency requirements |
| vLLM | Batch/concurrent model serving component | Conditional GPU installation profile; benchmark exact six-role artifacts and API behavior before admission |

DeepSpeed, FlashAttention and LlamaFactory are deferred for respectively measured distributed/memory needs, compatible kernel benefit and a deliberate alternate training frontend. llm.c, Mamba and KTransformers do not supply a demonstrated necessary component for the selected small-dense-model baseline. This judgment changes if the model/hardware workload changes.

## 4. Agentic components from the earlier 36 entries

Select **PydanticAI's public direct-model/provider layer** for the model gateway, not its entire campaign/agent execution stack. Its typed `Model.request`/direct request interfaces, model messages, provider adapters and profiles address the required local-plus-frontier protocol differences. Keep the existing prototype's evidence/citation validation around returned proposals. No SDK tool executor gets broker credentials or owns workflow retries.

The owner-operated gateway constructs requests, budgets/disclosure and durable call receipts. It uses direct provider connections and qualified local endpoints; adopting the client library does not require a hosted Pydantic gateway or automatic provider fallback. Advertised schema/tool support is checked against the actual model/runtime profile. Disallow SDK/native tools that would bypass the product capability broker. [Direct model requests](https://pydantic.dev/docs/ai/core-concepts/direct/), [public model interface](https://pydantic.dev/docs/ai/api/models/base/), [provider/profile behavior](https://pydantic.dev/docs/ai/models/overview/).

MCP is a selected integration protocol rather than one original repository. Resolve its Python client boundary to the official `modelcontextprotocol/python-sdk` as an explicitly added infrastructure dependency. A versioned client session discovers only admitted tool schemas, applies per-call budget/deadline and records source-server/artifact identity. MCP discovery never grants execution authority. Local stdio or authenticated Streamable HTTP transport is qualified separately. [Official Python SDK](https://github.com/modelcontextprotocol/python-sdk).

LangGraph remains an alternative orchestration/planning implementation; its checkpoint/runtime layer would overlap the selected Temporal progression, and a separate bounded planner graph has no measured benefit yet. Smolagents' model wrapper overlaps the selected provider layer; that wrapper is not itself a code executor. Its separate code-agent loop is also not selected for the typed admitted experiment runtime. World-model/Minecraft/physical-video research does not replace source/telemetry assertions or property-specific twins. No choice here proves these alternatives inherently inferior.

## 5. New components from the 27 entries

| Source | Useful component | Concrete integration boundary |
|---|---|---|
| codebase-memory-mcp | Static source/IaC graph index/query tools | Authorized snapshot → isolated index keyed by source/tool digest → read-only structural observations with file/span provenance; deployment assertions need separate observations |
| radare2 | Structured binary analysis | Immutable binary hash → offline disposable parser/analysis worker → bounded typed observations and raw artifacts; dynamic execution separately admitted |
| TruffleHog | Native JSON secret detection and optional detector verification | Snapshot scanning with verification disabled; separate scoped provider verification with raw secrets restricted |
| Sigma | Selected detection rules, pinned `SigmaHQ/pySigma-backend-splunk` (`35f349b03d7c6e2a7b3096cb66cf904ab3ecf73d`), pinned `SigmaHQ/pySigma-pipeline-windows` (`5d7170663e3799e6cafaa2d0847ce30a5489827c`) and a Splunk search REST connector | First qualification fixture converts a Windows Sysmon process-creation rule to SPL, runs it against a fixture index, and proves positive, healthy-negative and unhealthy/no-sensor cases. Health requires a recent source heartbeat, expected index/sourcetype, bounded ingestion lag and clock skew, and a successful scoped query. No sensor or unhealthy coverage is inconclusive. Both pinned repos declare LGPL-2.1; isolate as a replaceable adapter and review distribution obligations. [Backend source](https://github.com/SigmaHQ/pySigma-backend-splunk/tree/35f349b03d7c6e2a7b3096cb66cf904ab3ecf73d), [Windows pipeline source](https://github.com/SigmaHQ/pySigma-pipeline-windows/tree/5d7170663e3799e6cafaa2d0847ce30a5489827c). |
| IBM ARES | Robustness configurations/connectors/results | Frozen candidate model or composed agent → isolated adversarial evaluation profile → native evidence plus independent check, not a campaign controller |
| PayloadsAllTheThings | Curated source-cited methods/test assets | Licensed content subset → knowledge retrieval and controlled fixture cases; prose never authorizes arbitrary execution |
| SecLists | Curated assessment/test data subsets | Manifest-bound list slices → admitted capability profile with request budget; raw datasets are not automatic training inputs |

Gstack and ForgeCode are two **development-only** choices. Gdsdecomp, the Web3 discovery catalog, HackTricks corpus use and gitGraber monitor are four deferred choices with explicit target/domain/rights/compatibility conditions. Fourteen new dependencies are excluded with per-entry reasons in REPOSITORY-DECISIONS.md.

## 6. Quantum components from the earlier 59 entries

Quantum integration has three concrete product roles: (1) optimize the ranking/scheduling of already-defined recon, validation, exploitation, AD and detection experiments under cost, dependency, resource and coverage constraints; (2) estimate quantum resources for algorithms relevant to inventoried public-key/key-exchange use; and (3) test post-quantum implementation and protocol interoperability with synthetic keys and controlled endpoints. The optimizer only returns a candidate schedule; the current capability/scope evaluator and ordinary product workflow decide what can be dispatched. It does not replace M3 or M4.

| Repository | Integration | Decision |
|---|---|---|
| `microsoft/qdk` | Classical worker uses its resource estimator against a versioned cryptographic inventory and declared error-correction/hardware assumptions | Selected for quantum-risk estimation; output is an estimate with assumptions and sensitivity, not key recovery |
| `dwavesystems/dwave-ocean-sdk` | Optional `dimod`/Leap hybrid CQM adapter for the same frozen experiment-selection problem used by the classical baseline | Conditional backend experiment; D-Wave Leap is distinct from Amazon Braket and incurs its own account/usage conditions |
| `open-quantum-safe/liboqs` | Isolated interoperability/conformance fixtures for selected algorithms, synthetic keys and test endpoints | Deferred pending support, dependency, license, provider and test-fixture qualification; not selected as a production protector |
| `open-quantum-safe/oqs-provider` | Optional OpenSSL provider profile for those fixtures, with actual provider/algorithm availability recorded | Deferred with `liboqs`; verify native OpenSSL precedence and enabled algorithms per version |
| `veorq/awesome-post-quantum` | Curated pointer source for reviewed research intake | Reference material only; its license and individual links must be checked before reuse |
| `QuantumVillage/awesome-quantum-security` | Curated pointer source for reviewed research intake | Reference material only; its license and individual links must be checked before reuse |
| Added: `amazon-braket/amazon-braket-sdk-python` | Optional AWS worker submits simulator/QPU tasks and stores native device/task IDs and problem results | Added infrastructure dependency, not one of the 165 supplied entries |
| Added: `google/or-tools` | `ortools.sat.python.cp_model` provides the integer/Boolean CP-SAT baseline for experiment selection and bounded scheduling | Concrete classical baseline outside the 165 supplied entries; Apache-2.0; solver statuses and time limit retained in result evidence |

Of the original 59 quantum entries, **one is selected for a concrete assessment role, five are retained as conditional research/reference components, and 53 remain outside this product profile**. These dispositions reflect product utility and qualification evidence, not a blanket rejection of quantum technology. `Qiskit/qiskit` is a technically valid alternative circuit stack, but duplicates the optional Braket/QAOA path for this AWS design; select it only if implementation evidence establishes a needed Qiskit-specific circuit workflow. For D-Wave use, submit through Leap/Ocean. AWS's currently documented Braket device list does not include D-Wave, so Ocean cannot be represented as a Braket backend. [Braket devices](https://docs.aws.amazon.com/braket/latest/developerguide/braket-devices.html), [Ocean samplers](https://docs.dwavequantum.com/en/latest/ocean/api_ref_system/samplers.html).

The optimization problem freezes candidate experiments and expected values before comparing solvers. A baseline model is `min αΣ(cost_i·x_i) − βΣ(value_i·x_i) − γΣ(coverage_weight_j·q_j)`, subject to eligibility, budget, dependencies, conflicts and resource constraints. OR-Tools CP-SAT is the specified classical baseline. Convert floating inputs to bounded declared integer units, record rounding error and check overflow; store model hash, version, seed, worker count, time limit, solver status, objective, best bound and gap. Only independently verified `OPTIMAL` or `FEASIBLE` assignments proceed; `FEASIBLE` is not proof of optimality and `UNKNOWN` produces no assignment. Braket QAOA or a distinct D-Wave hybrid CQM backend returns a candidate only. Check feasibility against the original constraints and current graph/autonomy revision, then compare solution quality, end-to-end latency and total cost. Distinguish classical, simulator, QPU and hybrid results. No backend is promoted based on a circuit demo or an optimizer's objective value alone. [OR-Tools CP-SAT](https://developers.google.com/optimization/cp/cp_solver), [bounded solve example](https://developers.google.com/optimization/cp/cp_tasks).

QDK estimation and PQC fixture paths are classical compute jobs on the AWS application plane. QPU work is optional and carries provider/device/task metadata, usage budget, frozen problem hash, raw result and recovery state. The default external quantum request contains the reduced optimization problem; engagement disclosure settings determine what other inventory attributes can be sent to a provider.

## 7. How the extracted parts connect

All security components implement C04 native adapters and C05 effect semantics. Their raw evidence goes through C06 into one graph and report pipeline. Source/data packages feed the same provenance/rights-controlled knowledge system. PydanticAI provider components feed C03 model-turn receipts; no tool call reaches a native worker without the broker. The training stack consumes reviewed C09 data and produces artifacts admitted by the same model registry that serves M1-M6. Temporal coordinates these jobs; PostgreSQL remains domain/effect authority.

Repository upgrades change immutable capability/data/model releases. Selective extraction never implies ignoring an upstream dependency or license. A failed module/source/provider interface blocks only its advertised capability, and the UI shows the resulting coverage gap. One installer can therefore operate a coherent system without pretending every selected upstream component shares a language, failure model or deployment process.
