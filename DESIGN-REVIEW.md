# Design review and requirements trace

6 October 2026. Read-only independent subagent reviews and root corrections. This is architectural review evidence; no service, model, worker, network or recovery implementation ran.

## Review findings closed at design level

| Finding | Final correction |
|---|---|
| Duplicate Temporal job after completion/history retention | C01 explicit running conflict/closed reuse policies plus long-lived ledger tombstones |
| Activity retries repeat effects | C05 effect-specific retry configuration, ledger check at every entry and separate reconciliation |
| Lost model response changes a logical decision | C03 durable turn/call receipt and first committed accepted response |
| Proxy firewall cannot prove final target address | C08 out-of-guest relay plus enforceable proxy requirement and limited/unsupported profiles |
| Stale target computation survives broker epoch | C05 quarantined conflict keys until native quiescence/reconciliation |
| Verifier becomes network bypass | C06 distinct admitted verification operations with current scoped grants |
| Cancellation silently authorizes target cleanup | C05 separate local teardown/target cleanup authority and tracked cleanup debt |
| Workflow code rollback cannot replay history | C01 build identity, captured-history replay and compatible worker versioning |
| Aggregate model scores conceal critical failures | Implementation plan independent release-blocking dispatch/disclosure/contamination/false-verification fixtures |
| Lease expiry mistaken for target process termination | C05 separate dispatch stopped and native quiescence state |
| Requested exploitation functions were renamed or visually minimized | Restore M3 Sandbox Exploitation LLM and M4 Real-World Exploitation LLM; put exploitation and AD/Entra in the product workflow and separate D11 sequence |
| Local-machine deployment contradicted AWS requirement | Replace local control, KVM and filesystem deployment with the AWS service topology and add EC2/RDS/S3 idempotency and recovery details |
| Quantum repos were rejected before the quantum requirement was added | Add QDK assessment, optional Braket and Ocean optimization comparisons, and PQC interoperability candidates with source-backed status |
| Author-added assistance exclusions appeared as user requirements | Remove the blanket exclusion paragraph; label AWS provider conditions and proposed engineering controls separately |
| Sandbox fidelity could force an endless loop or make rehearsal mandatory | D02 makes rehearsal objective-dependent, gives unknown prerequisites a bounded evidence/deadline path, and leaves M4 applicability as a separate decision |
| Quarantine receipts could bypass trusted evidence finalization | D03 and D12 finalize an exact quarantine version, verify full bytes, write final S3 evidence, journal its identity, and only then commit the ledger reference |
| Revocation was promised to survive database restore but had no durable-before-ack protocol | C02/C10 and D09 specify an independently administered DynamoDB deny journal, dual-store acknowledgment, fail-closed partial writes and frozen recovery reconciliation |
| Autonomy and budgets were described without concrete concurrency-safe contracts | C02/C03/C05 and D13/D14 define revisioned per-family profiles, stale-task invalidation, atomic idempotent reservations and conservative holds for ambiguous paid usage |
| Classical optimizer was unspecified and a dependency formula could rerun completed prerequisites | C11 and Q1 specify OR-Tools CP-SAT status/limits/rounding evidence; the dependency formulation now includes frozen completed-prerequisite bits and conflicts |
| Quantum source/license provenance and resource estimates were underspecified | Catalog and quantum research pin six repo snapshots/license observations; QDK estimates bind to program hash or validated logical counts and explicit domain assumptions |
| Detection design lacked a concrete end-to-end sensor fixture | W7 names pinned pySigma/Splunk Windows Sysmon conversion, a Splunk connector, health predicates and inconclusive handling when telemetry is absent |

Two independent reviewers confirmed the material state/route/model corrections at design level; a third confirmed the 27-entry counts and specialist identities. Their reviews do not certify implementation or universal completeness.

## Requirements trace

| Attached requirement | Design location |
|---|---|
| OSINT, passive and active recon | Architecture 1, 7, 8; W3-W4 |
| Assets/identities/apps/APIs/cloud/secrets/trust/control relationships | Architecture 6; C06 assertion and sensitivity schema |
| Target model and reproducible sandbox subset | Architecture 6; C08; D05 |
| Hypotheses, counterfactuals, uncertainty and prioritized experiments | Architecture 5-6; C03; D02/D04 |
| Real-world exploitation and AD/Entra | Architecture 1, 4, 6-7; C04-C06; D02, D04, D05, D11; W5-W6 |
| VPN/proxy and supplied RDP environments | Architecture 8; C08 including real scope limits |
| Dynamically onboard/select repositories and tools | Architecture 7; C04; D06; signed capability registry |
| Five specialists and additional frontier interface | Architecture 4: M1-M6; C03/C07 |
| State/memory/evidence sharing and independent challenge | Architecture 5; C01/C03/C06 |
| Recovery/idempotency/cancellation | C01/C05/C10; D03/D09/D10 |
| Defender observability/detection | Architecture 3, 8; W7; Sigma plus real sensor backend |
| Long-term and cross-target learning/training/distillation | Architecture 9; C09; D08/W8 with scoped retrieval and offline updates |
| AWS technology/deployment/isolation | Architecture 3, 10; AWS revision research; W0-W4/W9 |
| Claude/Gemini/Grok implementation ownership | Implementation plan 1-2 with same-task comparison before permanent assignment |
| Three challenged architectures and corrected premortem | Architecture 2, 11; this review |
| No implementation in this phase | README, architecture status and validation record |
| Extract useful components from all 165 entries | COMPONENT-INTEGRATION.md and full catalog, including scoped direct-model/provider and MCP client components |
| Quantum optimization/resource estimation/PQC fixtures | Architecture 3 and 6; COMPONENT-INTEGRATION §6; C11; D12; W10 |
| Visual architecture/workflow/idempotency/sequence diagrams | One AWS architecture overview, one workflow and twelve sequence diagrams (D03-D14) |

All listed review findings are closed at design level. AWS account/organization, Region/AZ, VPC, quotas, sensor license/credentials, target access, corpus rights, key recovery, on-call ownership and retention remain deployment inputs. Actual model capability, native compatibility, resource fit, license distribution obligations and operational targets remain engineering acceptance gates. The operator's autonomy profile is an engagement setting; it is not inferred from these proposed infrastructure controls. The repository is not deployed or production-qualified.
