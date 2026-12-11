import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Folder,
  FolderOpen,
  Github,
  Lightbulb,
  MousePointerClick,
  ShieldAlert,
  X,
} from 'lucide-react';
import { siC, siFastapi, siLangchain, siOnnx, siPostgresql, siPython, siRiscv } from 'simple-icons';

const PROJECTS = [
  {
    title: 'Clinic Appointment Agent',
    tech: ['LangGraph', 'FastAPI', 'PostgreSQL', 'pgvector', 'React', 'TypeScript', 'Docker'],
    logo: { si: siLangchain, color: '#1C3C3C' },
    context: 'Personal Project',
    github: 'https://github.com/AareRenuShri/clinic-appointment-agent',
    demo: null,
    issue: {
      lead: 'Healthcare assistants often hallucinate clinic policies, execute unsafe bookings without patient confirmation, and fail non-English speakers.',
      points: [
        'Unconstrained LLM tool calling can book or cancel appointments without explicit user confirmation.',
        'Standard English-only RAG pipelines fail when patients ask clinic policy questions in Telugu or Hindi.',
        'Evaluating agentic workflows in CI usually breaks or stalls when external LLM API keys are absent.',
      ],
    },
    solution: {
      lead: 'Stateful LangGraph orchestration with Human-in-the-Loop interrupt() gates, trilingual pgvector RAG, and JWT-secured FastAPI.',
      points: [
        'Built a LangGraph StateGraph with MemorySaver checkpointing scoped per (user_id, thread_id), pausing mutating tools (book/cancel) at an approval_gate interrupt().',
        'Indexed 12 English, Telugu, and Hindi clinic policy FAQs using 384-dim paraphrase-multilingual-MiniLM-L12-v2 embeddings averaged per language in PostgreSQL pgvector.',
        'Added automatic Unicode script detection (EN/TE/HI) so the agent and DemoClinicChatModel respond in the patient’s language, paired with a React + TypeScript Approve/Reject UI.',
      ],
    },
    limitations: {
      lead: '100% pass rate and 1.00 Recall@3 across EN/TE/HI evals, with trade-offs around demo-mode coverage and live clinic integration.',
      points: [
        'Offline DemoClinicChatModel relies on deterministic keyword routing for zero-key CI; nuanced multi-turn phrasing requires an OpenAI API key.',
        'MemorySaver stores checkpoints in-memory rather than a persistent PostgreSQL checkpointer across server restarts.',
        'Doctor availability uses seeded schedules rather than a live EHR/HL7 FHIR calendar integration.',
      ],
    },
  },
  {
    title: 'Foreign Object Sorter',
    tech: ['PyTorch', 'ONNX Runtime', 'Python', 'C# .NET 8', 'Arduino'],
    logo: { si: siOnnx, color: '#005CED' },
    context: 'Personal Project',
    github: 'https://github.com/AareRenuShri/foreign-object-sorter',
    demo: null,
    issue: {
      lead: 'Industrial conveyor sorters miss never-before-seen contaminants and mis-time air-jet pulses when belt speed or pipeline latency drifts.',
      points: [
        'Supervised object detectors alone only catch trained classes, missing 47.7% of unseen contaminants in open-set tests.',
        'On a moving gravel belt, a fixed delay misses targets whenever belt speed fluctuates or camera/valve lag shifts.',
        'Edge hardware needs sub-5 ms inference without heavy GPU dependencies.',
      ],
    },
    solution: {
      lead: 'Hybrid INT8 ONNX detector + gravel-only Anomaly Autoencoder paired with a latency-compensated ejection timing controller.',
      points: [
        'Combined TinyBeltDetector (ONNX INT8, 0.40 ms, 2,511 FPS) with an unsupervised GravelAutoencoder (1.86 ms INT8) trained solely on normal gravel.',
        'Built BeltObjectTracker (motion-predicted IoU + history-span speed estimation) and EjectionTimingController compensating for readout, vision, and 18 ms solenoid valve lag.',
        'Implemented Arduino/ESP32 micros() ring-buffer firmware over UART, a C# (.NET 8) ONNX Runtime edge host, and parametric OpenSCAD 3D-printable mounts.',
      ],
    },
    limitations: {
      lead: 'Achieved 92.9% live mixed-contaminant ejection hit rate and cut unseen miss rate to 40.7%, with sensitivity to glare and overlap.',
      points: [
        'Specular glare (high_glare) dropped ejection hit rate to 64.3% (32.9 ms mean timing error), and overlapping objects dropped to 75.0%.',
        'Validation and stress benchmarks were run on synthetic conveyor video rather than a live physical pneumatic rig.',
        'Open-set recall (59.3% hybrid) still leaves ~40.7% of low-contrast unseen items undetected.',
      ],
    },
  },
  {
    title: 'Query Optimization & Indexing Analysis',
    tech: ['PostgreSQL', 'Python'],
    logo: { si: siPostgresql, color: '#4169E1' },
    context: null,
    github: 'https://github.com/AareRenuShri/db-optimizer-analysis',
    demo: null,
    issue: {
      lead: 'Blindly adding database indexes slows bulk inserts and can make high-selectivity queries up to 6x slower than sequential scans.',
      points: [
        'Maintaining B-tree indexes during bulk data loading adds heavy write amplification.',
        'Query planners switch execution strategies across parameter ranges, but brute-force EXPLAIN probing is O(N).',
        'Comparing raw EXPLAIN JSON trees fails because cost and cardinality estimates fluctuate.',
      ],
    },
    solution: {
      lead: 'Controlled 6M-row TPC-H benchmarks, a structural EXPLAIN plan comparator, and divide-and-conquer plan-switch detection.',
      points: [
        'Benchmarked 5 indexing strategies across 50 selectivity levels on 6,001,215 TPC-H lineitem rows using warm-cache methodology.',
        'Built a recursive Python plan comparator that normalizes PostgreSQL EXPLAIN (FORMAT JSON) trees by ignoring cost/row-count noise.',
        'Designed a divide-and-conquer search over parameterized date ranges to locate every optimizer plan switch.',
      ],
    },
    limitations: {
      lead: '18% faster post-load indexing and ~95% fewer EXPLAIN queries (16 vs ~365), scoped to single-table TPC-H workloads.',
      points: [
        'Divide-and-conquer assumes monotonic/contiguous plan regions; non-convex cost surfaces with narrow plan islands could be missed.',
        'Warm-cache single-client benchmarks exclude concurrent write contention and multi-table join plans.',
        'Tied to PostgreSQL EXPLAIN JSON node schemas.',
      ],
    },
  },
  {
    title: 'xv6 OS Kernel Extensions',
    tech: ['C', 'RISC-V', 'QEMU'],
    logo: { si: siC, color: '#A8B9CC' },
    context: 'Course Project (OS II)',
    github: 'https://github.com/AareRenuShri/xv6-os-kernel-extensions',
    demo: null,
    issue: {
      lead: 'Base xv6 uses a simple round-robin scheduler, kills processes on out-of-memory, and lacks disk scheduling or fault-tolerant storage.',
      points: [
        'Round-robin scheduling treats interactive I/O-bound processes and CPU-bound batch jobs identically.',
        'Without virtual memory page replacement, memory pressure immediately terminates running processes.',
        'Single-disk block I/O provides no seek optimization or redundancy against disk failure.',
      ],
    },
    solution: {
      lead: 'Four integrated kernel subsystems: syscall accounting, 4-level SC-MLFQ scheduler, Clock page replacement, and RAID 0/1/5 disk swap.',
      points: [
        'Added process-info and syscall-count tracking syscalls in the xv6-riscv kernel.',
        'Engineered a 4-level priority scheduler (SC-MLFQ) using syscall counts to classify interactive vs. CPU-bound tasks with aging to prevent starvation.',
        'Implemented Clock page replacement with disk-backed swap, FCFS/SSTF disk scheduling, and RAID 0/1/5 across simulated disks.',
      ],
    },
    limitations: {
      lead: 'Full integrated kernel runs in QEMU, constrained by xv6’s teaching-OS hardware and concurrency model.',
      points: [
        'Validated inside QEMU simulated disks rather than bare-metal RISC-V boards or NVMe hardware.',
        'RAID and swap layers are scoped to xv6’s fixed buffer-cache and single-process address space limits.',
        'Individual PA1–PA4 folders contain assignment diffs; only the merged kernel builds standalone.',
      ],
    },
  },
  {
    title: 'Log Classifier API',
    tech: ['FastAPI', 'Docker', 'Render'],
    logo: { si: siFastapi, color: '#009688' },
    context: 'Personal Project',
    github: 'https://github.com/AareRenuShri/log-classifier-api',
    demo: 'https://log-classifier-api.onrender.com/docs',
    issue: {
      lead: 'Trained ML log classifiers stay trapped in notebooks unless wrapped in a consistent, low-latency HTTP serving pipeline.',
      points: [
        'Raw log lines contain variable user IDs, timestamps, and numbers that cause train/inference preprocessing skew.',
        'Downstream services need schema-validated REST endpoints rather than manual Python script invocations.',
      ],
    },
    solution: {
      lead: 'FastAPI /classify service applying identical regex log normalization before TF-IDF + Logistic Regression inference.',
      points: [
        'Applied regex normalization to replace variable tokens with placeholders prior to TF-IDF vectorization, fixing train/serve skew.',
        'Wrapped the scikit-learn pipeline in FastAPI with Pydantic request/response validation and interactive Swagger UI.',
        'Configured Render deployment with environment-driven port binding for public HTTP access.',
      ],
    },
    limitations: {
      lead: '99.6% test accuracy (248 logs) and 96.9% unseen accuracy (32 logs), scoped to 4 fixed log classes.',
      points: [
        'Classifies into 4 predefined categories (auth_failure, normal, null_pointer, timeout) without out-of-distribution rejection.',
        'Hosted on Render’s free tier, so cold starts can add initial request latency.',
        'TF-IDF + Logistic Regression relies on lexical patterns rather than deep semantic context.',
      ],
    },
  },
  {
    title: 'RISC-V FPU vs Load/Store Performance',
    tech: ['RISC-V Assembly', 'gem5'],
    logo: { si: siRiscv, color: '#283272' },
    context: 'Course Project',
    github: 'https://github.com/AareRenuShri/riscv-fpu-vs-loadstore',
    demo: null,
    issue: {
      lead: 'Repeatedly loading and storing intermediate matrix values from main memory stalls the pipeline compared to keeping operands in FPU registers.',
      points: [
        'Instruction-set simulators like Ripes, Venus, RARS, and CreatorSim lack realistic FP pipeline stalls or full RV32IMFD support.',
        'Measuring true memory-vs-register trade-offs requires cycle-accurate cache and memory delay modeling.',
      ],
    },
    solution: {
      lead: 'Cycle-accurate gem5 simulations comparing baseline load/store vs. FPU register-accumulated matrix multiplication in RISC-V assembly.',
      points: [
        'Implemented baseline and FPU-optimized RV32IMFD matrix multiplication routines across 16×16 to 128×128 matrices.',
        'Kept inner-loop accumulators in FPU registers to eliminate redundant memory load/store instructions.',
        'Collected cycle and instruction counts from gem5 stats.txt across all matrix dimensions.',
      ],
    },
    limitations: {
      lead: '38.6% speedup on microbenchmarks (505 vs 311 cycles) and 6–7% end-to-end improvement on full matrix multiplication.',
      points: [
        'Limited to 32 available architectural FPU registers, requiring register tiling/spilling for larger matrices.',
        'Evaluated in gem5 single-core simulation without SIMD vector extensions (RVV).',
        'Performance gains narrow as matrix size grows and L1 cache misses dominate.',
      ],
    },
  },
  {
    title: 'Log Analyzer',
    tech: ['Python', 'Matplotlib'],
    logo: { si: siPython, color: '#3776AB' },
    context: 'Personal Project',
    github: 'https://github.com/AareRenuShri/log-analyzer',
    demo: null,
    issue: {
      lead: 'Raw multi-day server logs are noisy and often contain malformed lines that crash naive parsers or silently corrupt error counts.',
      points: [
        'Manually grepping hundreds of log lines makes daily error trends and top failure causes hard to spot.',
        'Corrupted or non-conforming entries break rigid string-splitting scripts.',
      ],
    },
    solution: {
      lead: 'Defensive Python CLI log parser using compiled regex validation, Counter aggregation, and Matplotlib trend charts.',
      points: [
        'Validated every line against compiled regex patterns, safely skipping and reporting malformed entries without crashing.',
        'Aggregated severity levels, daily error counts, and top failure messages across 500+ lines using collections.Counter.',
        'Generated daily bar charts and error-reason pie charts alongside a weighted-random synthetic log generator.',
      ],
    },
    limitations: {
      lead: 'Processes multi-day logs into visual summaries cleanly, designed as a single-file batch CLI tool.',
      points: [
        'Loads and parses logs synchronously in a single pass rather than streaming multi-gigabyte distributed log files.',
        'Expects a fixed log line format defined by the compiled regex pattern.',
        'Outputs static PNG charts rather than an interactive live dashboard.',
      ],
    },
  },
];

const SECTIONS = [
  { key: 'issue', num: '01', label: 'The Issue', Icon: AlertCircle, sheetClass: 'animate-sheet-1' },
  { key: 'solution', num: '02', label: 'Solution & Approach', Icon: Lightbulb, sheetClass: 'animate-sheet-2' },
  { key: 'limitations', num: '03', label: 'Results & Limitations', Icon: ShieldAlert, sheetClass: 'animate-sheet-3' },
];

export default function Projects() {
  const [openIndex, setOpenIndex] = useState(null);
  const open = openIndex === null ? null : PROJECTS[openIndex];

  useEffect(() => {
    if (openIndex === null) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpenIndex(null);
      if (e.key === 'ArrowRight') setOpenIndex((i) => (i === null ? null : (i + 1) % PROJECTS.length));
      if (e.key === 'ArrowLeft') setOpenIndex((i) => (i === null ? null : (i - 1 + PROJECTS.length) % PROJECTS.length));
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openIndex]);

  return (
    <section id="projects" className="relative bg-[#f4f3f0]">
      <div className="mx-auto w-full max-w-[1600px] px-6 py-16 sm:px-10 sm:py-20 lg:py-24">
        {/* Heading + hint */}
        <div className="text-center">
          <h2 className="font-display text-5xl leading-none tracking-[-0.01em] text-neutral-900 sm:text-6xl lg:text-[5vw]">
            PROJECTS
          </h2>
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-neutral-400 sm:text-sm">
            <MousePointerClick className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Click on a folder to open the project
          </p>
        </div>

        {/* Folder grid */}
        <div className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-10 lg:mt-16 lg:gap-x-10">
          {PROJECTS.map((project, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={project.title} className="flex w-40 flex-col items-center sm:w-48 lg:w-52">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-label={`${isOpen ? 'Close' : 'Open'} ${project.title}`}
                  className="relative rounded-lg transition-transform duration-200 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
                >
                  {isOpen ? (
                    <FolderOpen
                      className="h-28 w-28 fill-[#e8e6e2] text-[#dcdad6] sm:h-32 sm:w-32"
                      strokeWidth={1}
                      aria-hidden="true"
                    />
                  ) : (
                    <Folder
                      className="h-28 w-28 fill-[#e8e6e2] text-[#dcdad6] sm:h-32 sm:w-32"
                      strokeWidth={1}
                      aria-hidden="true"
                    />
                  )}
                  {/* Tech logo sticker on the folder body */}
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-[58%] flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.12)] ring-1 ring-neutral-900/10 sm:h-11 sm:w-11"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5 sm:h-6 sm:w-6"
                      fill={project.logo.color}
                    >
                      <path d={project.logo.si.path} />
                    </svg>
                  </span>
                </button>
                <p className="mt-3 text-center text-xs font-bold uppercase tracking-wide text-neutral-900 sm:text-sm">
                  {project.title}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full-screen 3D folder-open overlay with 3 sections */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={open.title}
          className="animate-overlay-fade fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#f4f3f0]/95 backdrop-blur-md lg:overflow-hidden"
        >
          {/* Top bar: 3D opening folder badge + metadata + controls */}
          <div className="mx-auto flex w-full max-w-[1600px] shrink-0 flex-wrap items-center justify-between gap-4 border-b border-neutral-900/10 px-6 py-4 sm:px-10 lg:py-5">
            <div className="flex items-center gap-4">
              {/* 3D Animated Folder Icon */}
              <div key={`folder-${open.title}`} className="relative h-14 w-16 shrink-0">
                {/* Back plate */}
                <div className="absolute inset-x-0 bottom-0 top-2 rounded-lg bg-[#d5d2cc] ring-1 ring-neutral-900/10" />
                <div className="absolute left-0 top-0.5 h-3 w-7 rounded-t-md bg-[#d5d2cc]" />
                {/* Tech sticker emerging from inside */}
                <span className="animate-sheet-1 absolute left-1/2 top-2.5 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-neutral-900/10">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill={open.logo.color}>
                    <path d={open.logo.si.path} />
                  </svg>
                </span>
                {/* Front glass/paper flap tilting open in 3D */}
                <div className="animate-folder-flap absolute inset-x-0 bottom-0 top-3.5 z-20 rounded-lg bg-[#e8e6e2]/90 shadow-md ring-1 ring-neutral-900/15 backdrop-blur-sm" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-display text-lg uppercase tracking-tight text-neutral-900 sm:text-2xl">
                    {open.title}
                  </h3>
                  {open.context && (
                    <span className="rounded-full bg-neutral-900/5 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                      {open.context}
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {open.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-neutral-700 ring-1 ring-neutral-900/10"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              <a
                href={open.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-neutral-900 ring-1 ring-neutral-900/10 transition-colors hover:bg-neutral-900 hover:text-white"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                GitHub
              </a>
              {open.demo && (
                <a
                  href={open.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-700"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Live Demo
                </a>
              )}

              <div className="flex items-center gap-1 border-l border-neutral-900/10 pl-3">
                <button
                  type="button"
                  onClick={() => setOpenIndex((openIndex - 1 + PROJECTS.length) % PROJECTS.length)}
                  aria-label="Previous project"
                  className="rounded-full p-2 text-neutral-700 transition-colors hover:bg-neutral-900/5 hover:text-neutral-900"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpenIndex((openIndex + 1) % PROJECTS.length)}
                  aria-label="Next project"
                  className="rounded-full p-2 text-neutral-700 transition-colors hover:bg-neutral-900/5 hover:text-neutral-900"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpenIndex(null)}
                  aria-label="Close project"
                  className="ml-1 rounded-full bg-neutral-900/5 p-2 text-neutral-900 transition-colors hover:bg-neutral-900 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Three full-screen sections emerging from the opened folder */}
          <div
            key={open.title}
            className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-5 px-6 py-6 sm:px-10 lg:grid-cols-3 lg:gap-6 lg:py-8"
          >
            {SECTIONS.map(({ key, num, label, Icon, sheetClass }) => {
              const section = open[key];
              return (
                <article
                  key={key}
                  className={`${sheetClass} flex flex-col justify-between rounded-2xl bg-white p-6 shadow-[0_6px_28px_rgba(0,0,0,0.07)] ring-1 ring-neutral-900/10 sm:p-8`}
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-neutral-900/10 pb-4">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-xs font-bold text-[#f4f3f0]">
                          {num}
                        </span>
                        <h4 className="text-sm font-extrabold uppercase tracking-[0.08em] text-neutral-900 sm:text-base">
                          {label}
                        </h4>
                      </div>
                      <Icon className="h-5 w-5 text-neutral-400" strokeWidth={1.75} aria-hidden="true" />
                    </div>

                    <p className="mt-5 text-[15px] font-semibold leading-relaxed text-neutral-900 sm:text-base">
                      {section.lead}
                    </p>

                    <ul className="mt-5 space-y-3.5">
                      {section.points.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-3 text-sm leading-relaxed text-neutral-700 sm:text-[15px]"
                        >
                          <span
                            className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-900"
                            aria-hidden="true"
                          />
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-neutral-900/5 pt-4 text-[11px] font-medium uppercase tracking-widest text-neutral-400">
                    <span>{open.title}</span>
                    <span>
                      {num} / 03
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
