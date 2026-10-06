# Quantum capability revision for the AWS architecture

Research date: 6 October 2026. This is a source-checked design recommendation, not an installed integration, executed benchmark, paid cloud task, or claim of quantum advantage. Q1 is an M4 specialist subworkflow for quantum-relevant cryptographic risk, PQC interoperability and experiment optimization. It supports the offensive-assessment product while sharing the M4 model bundle; it does not require a separate foundation model.

## Recommended integration

Add **Q1, a quantum red-team specialist profile inside M4**, backed by a worker behind the same engagement/evidence model. When M4's crypto inventory or experiment-planning task matches the profile, Q1 assists offensive assessment with three independently versioned capabilities:

1. `optimize_experiment_batch`: rank and schedule already supported assessment experiments against explicit budget, dependency, resource and coverage constraints. The default solver is classical. An optional quantum backend competes against that baseline on the same frozen problem.
2. `estimate_quantum_crypto_resources`: quantify physical-qubit and runtime requirements for Shor/Grover scenarios under declared algorithm and fault-tolerance assumptions. This produces estimates and sensitivity plots; key material is not an output of the estimator.
3. `test_pqc_interoperability`: exercise selected algorithm/protocol implementations with synthetic keys, record negotiation and compatibility, and compare malformed-input/error behavior against specifications. PQC runs on classical processors and is distinct from QPU-assisted optimization.

Q1 supports M4's offensive work by prioritizing existing assessment experiments, estimating future quantum attack feasibility against recorded crypto inventory, and assessing PQC protocol implementations. The optimization result is a candidate schedule. The workflow checks its constraints and then records actual target outcomes through the normal evidence process. Approximate solvers can return infeasible, stale or inferior assignments, so Q1 includes the original-problem verifier and a classical baseline.

```mermaid
flowchart LR
    A[Recon / exploitation / AD / validation observations] --> G[Versioned evidence and assessment graph]
    G --> P[Frozen experiment-selection problem]
    P --> C[OR-Tools CP-SAT bounded classical baseline]
    P --> Q[Optional quantum solver worker]
    Q --> B[Amazon Braket: local / SV1 / selected gate QPU]
    Q -. Alternative, separate account .-> D[D-Wave Leap hybrid CQM]
    C --> V[Constraint and objective verifier]
    B --> V
    D --> V
    V --> S[Controller executes supported experiment schedule]
    G --> R[QDK resource-estimation worker]
    G --> T[PQC interoperability worker]
    R --> E[Report, assumptions and retained evidence]
    T --> E
    S --> E
```

Amazon Braket's currently documented QPU providers are AQT, IonQ, IQM, QuEra and Rigetti. Its table also lists local simulators and SV1/DM1 managed simulators. **D-Wave is absent from that table**: Ocean's Leap hybrid solver must be a separate provider adapter rather than a claimed Braket annealer. Device/region availability must be refreshed at deployment and task submission. [AWS device table](https://docs.aws.amazon.com/braket/latest/developerguide/braket-devices.html), [D-Wave sampler documentation](https://docs.dwavequantum.com/en/latest/ocean/api_ref_system/samplers.html)

## Repositories with concrete roles

| Original entry | Repository | Revised role | Status recommendation |
| --- | --- | --- | --- |
| #3 | `microsoft/qdk` | Resource-estimation worker for cryptographic-risk scenarios and documented hardware assumptions | Useful optional assessment component; executes classically on AWS compute; source snapshot `8b3083413760eeeef21ee58b5cf14104d3d63265`, MIT |
| #6 | `dwavesystems/dwave-ocean-sdk` | `dimod` problem representation and separate Leap hybrid CQM adapter | Conditional alternative backend, not a second mandatory quantum stack; source snapshot `7b2a93054c30c51ac8afa318b496572b6c9b6dd9`, Apache-2.0 |
| #51 | `open-quantum-safe/liboqs` | Isolated PQC conformance/interoperability testing | Optional testing component; not the product's default cryptographic protector; source snapshot `e6b9e783747536f34700aab4bd10718c2fecab3f`, generally MIT with separately licensed third-party subfolders |
| #52 | `open-quantum-safe/oqs-provider` | Explicit OpenSSL provider profile for selected PQC experiments | Optional testing component alongside #51; source snapshot `a17de50a069f9965ae7c4b98219e96e6419f15ff`, MIT |
| #55 | `veorq/awesome-post-quantum` | Pointers for reviewed research intake | Reference only; source snapshot `f04e083e00cf703ee85842958a305feb204d3fe0`; no repository license metadata located, so pointer-only and no copied content |
| #56 | `QuantumVillage/awesome-quantum-security` | Pointers for reviewed quantum-security research intake | Reference only; source snapshot `23eb133a419ed47c5040cf9fc17eddf02acf528a`, CC-BY-NC-SA-4.0; pointer-only and excluded from commercial training/content reuse |
| Added infrastructure | `amazon-braket/amazon-braket-sdk-python` | AWS simulator/QPU task submission, backend properties and result retrieval | New optional infrastructure dependency, outside the original 59; source snapshot `fe9cb10bcd5e740bf083e89b0f9cd18629e7d1b8`, Apache-2.0 |
| Added classical baseline | `google/or-tools` | Bounded CP-SAT experiment selection/scheduling baseline | Added dependency outside the 59; source snapshot `100f66e6242ab8bf8d32feb8f3bf086db66ae2b5`, Apache-2.0 |

These source snapshots were read-only GitHub REST metadata/license checks observed 6 October 2026; they are provenance anchors, not selected production build pins or successful integration tests. License links are immutable, for example [QDK MIT license](https://github.com/microsoft/qdk/blob/8b3083413760eeeef21ee58b5cf14104d3d63265/LICENSE.txt), [Ocean Apache-2.0 license](https://github.com/dwavesystems/dwave-ocean-sdk/blob/7b2a93054c30c51ac8afa318b496572b6c9b6dd9/LICENSE), [liboqs license](https://github.com/open-quantum-safe/liboqs/blob/e6b9e783747536f34700aab4bd10718c2fecab3f/LICENSE.txt), [oqs-provider MIT license](https://github.com/open-quantum-safe/oqs-provider/blob/a17de50a069f9965ae7c4b98219e96e6419f15ff/LICENSE.txt), [Braket SDK Apache-2.0 license](https://github.com/amazon-braket/amazon-braket-sdk-python/blob/fe9cb10bcd5e740bf083e89b0f9cd18629e7d1b8/LICENSE), and [OR-Tools Apache-2.0 license](https://github.com/google/or-tools/blob/100f66e6242ab8bf8d32feb8f3bf086db66ae2b5/LICENSE).

This recommendation gives **six of the original 59 entries a concrete role**: one assessment component, one conditional optimization backend, two testing components and two reference catalogs. The other **53 remain outside this deployment design**. The added Braket SDK and OR-Tools baseline are infrastructure dependencies outside the original 59; they are not two new mandatory hosted services. The two reference catalogs' identities and repository-level license metadata were checked, but their links have not been exhaustively audited.

`Qiskit/qiskit` (#1) is technically suitable for quantum circuits, but is not mandatory beside an AWS-native Braket implementation. If Qiskit's optimization package is specifically chosen for an experiment, record `qiskit-community/qiskit-optimization` as an added concrete package rather than assuming it is part of the original repository. `MinimumEigenOptimizer` maps a suitable quadratic program into an Ising operator and can use QAOA or a classical exact eigensolver. That is an alternative research implementation, not an additional baseline dependency. [Qiskit Optimization documentation](https://qiskit-community.github.io/qiskit-optimization/tutorials/03_minimum_eigen_optimizer.html)

The Ocean SDK is an installer/collection of packages. Extract and pin only the model and sampler packages actually used; do not equate an umbrella repository with one minimal runtime artifact. CQM supports constraints directly; BQM/QUBO needs penalty encoding. Leap's CQM service is hybrid quantum/classical, so its output must be labeled **hybrid**, with no inference that the whole computation ran on a QPU. [Ocean SDK](https://github.com/dwavesystems/dwave-ocean-sdk), [D-Wave model documentation](https://docs.dwavequantum.com/en/latest/ocean/api_ref_dimod/models.html), [hybrid solver properties](https://docs.dwavequantum.com/en/latest/industrial_optimization/solver_cqm_properties.html)

## Concrete optimization formulation

This is a proposed application model, not a proven beneficial quantum workload. Let each candidate experiment be a supported action with a recorded expected cost and coverage. For experiment `i`, binary `x_i` means selected. For coverage item `j`, binary `q_j` means covered. Let `A_ji` identify coverage, `c_i` be cost, `u_i` be expected useful evidence, and `e_i` be current eligibility supplied by the controller. Let frozen completion bit `d_p` identify whether prerequisite `p` is already satisfied by verified evidence at this graph revision.

Minimize:

\[
f(x,q)=\alpha\sum_i c_i x_i-\beta\sum_i u_i x_i-\gamma\sum_j w_jq_j
\]

Subject to:

\[
x_i\le e_i,\quad \sum_i c_ix_i\le B,\quad q_j\le\sum_i A_{ji}x_i,\quad x_i\le d_p+x_p\ \text{for required predecessor }p,\quad x_i+x_k\le1\ \text{for incompatible pair }(i,k).
\]

The frozen completion bit prevents a completed prerequisite from being rerun just to satisfy a dependency. If a prerequisite is not already complete (`d_p=0`), selection requires `x_p=1`. For time-indexed scheduling, introduce start-slot variables `y_it`, enforce `sum_t y_it = x_i`, capacity constraints over active experiments, and conditional predecessor finish-before-start constraints only when the prerequisite must run in this schedule. Use separate coverage weights for network, application, identity and detection-validation evidence rather than allowing one easy test class to consume the whole budget. Eligibility and graph inputs are frozen under an evidence revision; the optimization model cannot grant eligibility.

The baseline is OR-Tools CP-SAT (`ortools.sat.python.cp_model`), which requires integer coefficients. Convert cost, duration and utility into declared bounded integer units, record rounding bounds and reject overflow before model creation. Bound the solver with `max_time_in_seconds`; retain `OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, `MODEL_INVALID` or `UNKNOWN`, objective value, best bound, gap, model hash, seed, worker count and exact package version. Independently check every assignment against the original non-rounded eligibility, budget, dependency, conflict, resource and current-revision conditions. `FEASIBLE` means a valid feasible result was found, not that it is globally optimal; `UNKNOWN` supplies no schedule. [CP-SAT integer/status contract](https://developers.google.com/optimization/cp/cp_solver), [time-limited solve example](https://developers.google.com/optimization/cp/cp_tasks), [OR-Tools license](https://github.com/google/or-tools/blob/100f66e6242ab8bf8d32feb8f3bf086db66ae2b5/LICENSE).

For a QUBO backend, add squared penalties for equality constraints after explicit slack-variable conversion for inequalities:

\[
E(z)=f(z)+\sum_k\lambda_k\left(a_k^Tz-b_k\right)^2.
\]

Choose penalty bounds using an upper bound on objective improvement from a violation; validate every returned bit string against the **original** constraints. Penalty energy alone is insufficient evidence of feasibility. Prefer CQM or a classical constrained solver when slack expansion makes the QUBO larger or fragile.

For a gate-based experiment, the QUBO-to-Ising map is `x_i=(I-Z_i)/2`; a QAOA circuit samples candidate assignments from a parameterized cost/mixer evolution. Depth, shots, classical parameter search, routing and queue time all contribute to total cost. This mathematical mapping supplies no evidence that QAOA beats a classical solver on this product workload. [Qiskit QAOA and mapping documentation](https://qiskit-community.github.io/qiskit-optimization/tutorials/03_minimum_eigen_optimizer.html)

## Cryptographic-risk assessment

The evidence inventory should record the actual public-key/key-exchange algorithm, key size, protocol, certificate chain, negotiated result, implementation/provider version and required data-confidentiality lifetime. Compare that inventory with current standards and protocol support. NIST standardized ML-KEM in FIPS 203, ML-DSA in FIPS 204 and SLH-DSA in FIPS 205. Algorithm standardization does not establish that every application integration is correct. [NIST PQC project](https://csrc.nist.gov/Projects/Post-Quantum-Cryptography), [NCCoE inventory and interoperability workstreams](https://www.nccoe.nist.gov/applied-cryptography/migration-to-pqc)

Use QDK estimates with declared application, hardware, error-correction and error-budget inputs. Bind each estimate to an exact Q#/circuit/oracle program hash or validated logical resource counts and domain-validity checks. A repository inventory containing only algorithm family and key size cannot substantiate a physical-qubit/runtime estimate. Report physical qubits, runtime, assumptions and sensitivity. Run the estimator as a classical worker in the AWS deployment; Azure hosting is not required. [QDK repository](https://github.com/microsoft/qdk), [Microsoft resource-estimator model](https://learn.microsoft.com/en-us/azure/quantum/intro-to-resource-estimation)

liboqs explicitly describes research/prototyping use and advises against relying on it to protect sensitive production data. oqs-provider's current README says native OpenSSL implementations take precedence for overlapping standardized algorithms on OpenSSL 3.5+. Record the actual provider used; do not claim oqs-provider tested an algorithm it disabled. [liboqs](https://github.com/open-quantum-safe/liboqs), [oqs-provider](https://github.com/open-quantum-safe/oqs-provider)

## AWS execution and recovery contract

Run the formulation, classical solver, model validation and result interpretation on AWS compute. Braket receives the reduced numeric problem/circuit without assessment credentials, raw secrets or an unnecessary target inventory. Store native task ARN, device ARN, problem hash, SDK version, circuit hash, parameter iteration, shot count, solver mode, estimated/actual charges and evidence objects.

Reserve provider cost atomically before submission. Commit a submission intent before sending a Braket request. The stable `clientToken` and parameter-iteration correlation ID are known before dispatch; append `quantumTaskArn` only after the response, or recover it through qualified provider reconciliation after a lost response. The API exposes both token and returned task ARN and writes results into the designated S3 location. A QAOA parameter iteration is a new task under the same parent optimization run, not a retry of an earlier iteration. An unresolved provider submission retains the full conservative cost reservation. Before implementing retries, verify the service's token semantics and SDK behavior rather than assuming token presence proves indefinite exactly-once execution. [CreateQuantumTask API](https://docs.aws.amazon.com/braket/latest/APIReference/API_CreateQuantumTask.html)

```mermaid
sequenceDiagram
    participant C as Controller
    participant L as Durable run ledger
    participant W as Optimization worker
    participant B as Braket / alternative provider
    participant V as Constraint verifier
    C->>L: Commit frozen problem and optimization intent
    L->>W: Deliver run ID and problem hash
    W->>W: Solve classical baseline
    W->>L: Commit native submission intent and stable token
    W->>B: Submit optional quantum task
    B-->>W: Native task ID
    W->>L: Record native task ID
    alt Worker restarts or response is lost
        W->>L: Load intent and native task state
        W->>B: Reconcile same submission; do not create a new run
    end
    B-->>W: Measurements / candidate solution
    W->>V: Candidate plus original constraints and evidence revision
    V-->>C: Feasible candidate and comparison, or rejection
    C->>C: Recheck current inputs before scheduling experiments
```

## Premortem and qualification

| Failure | Design correction | Acceptance evidence |
| --- | --- | --- |
| Quantum branding hides a classical simulator | Record `classical`, `quantum_simulator`, `QPU`, or `hybrid` on every result | Provider/device record and retained native task result |
| Infeasible sample schedules invalid experiments | Validate the original constraints independently; fall back to classical solution | Zero accepted constraint violations on qualification set |
| Quantum path costs more and finishes later | Benchmark end-to-end time and cost, including model construction, queueing and classical parameter search | Paired frozen problems; quality, feasibility, time and cost reported |
| Stale graph produces an obsolete plan | Bind input evidence revision and recheck before execution | Changed inputs invalidate or recompute the schedule |
| Lost response duplicates paid work | Durable intent, stable native token, stored ID and reconciliation | Fault-injection receipts across submit/ack/record boundaries |
| Crypto estimate is presented as real key recovery | Label scenario assumptions and estimator output; keep demonstration and production inventories distinct | Reports contain no unsupported recovered-key or quantum-advantage claim |
| Standardized algorithm is mistaken for qualified transport | Record actual negotiated protocol/provider and test peers | Reproducible interoperable transcript and negative tests |

Advance the optional quantum backend into normal operation only when paired trials establish a useful benefit at the intended workload scale. A simulator validates formulation/circuit behavior; it does not demonstrate quantum hardware advantage. Until then, the production path remains executable through the classical solver, and the optional backend supplies explicitly labeled experimental results.
