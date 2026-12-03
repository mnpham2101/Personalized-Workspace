# AI Study Roadmap

## Prerequisites — Strong Foundation Assumed

- **OOP & Design Patterns** — C++, SOLID, Gang of Four
- **Statistics & Probability** — Distributions, Bayes, Hypothesis
- **Linear Algebra** — Matrix ops, Eigenvalues, SVD, PCA
- **Calculus & Optimization** — Gradient descent, Backpropagation
- **Data Structures & Algo** — Complexity, Graphs, Trees, Hash

## LEVEL 1 — Core AI Fundamentals
12/12/2026 - 01/30/2027

### [x] Topic: Python for AI
**Topics breakdown**
· Virtual envs (venv, pip, uv)
· NumPy, Pandas basics
· API client patterns (requests)
· Async programming

**Timeline:** 12/12/2026 - 12/17/2026

### [x] Topic: OpenAI Chat API
**Topics breakdown**
· Chat Completions & message roles
· Structured output & JSON mode
· Function calling & tool use
· Batch API · Rate limits · Errors

**Timeline:** 12/18/2026 - 12/23/2026

### [x] Topic: Embeddings & Similarity
**Topics breakdown**
· OpenAI embedding models
· Cosine similarity · t-SNE viz
· Semantic search & recommendation
· Text classification via embeddings

**Timeline:** 12/24/2026 - 12/29/2026

### [x] Topic: Vector Databases
**Topics breakdown**
· ChromaDB (local collections)
· Pinecone (cloud indexes)
· Metadata filtering & batch ops
· RAG integration patterns

**Timeline:** 12/30/2026 - 01/04/2027

### [x] Topic: Hugging Face Ecosystem
**Topics breakdown**
· Hub: models, datasets, spaces
· Transformers & pipelines
· Text gen, summarize, classify
· QA, zero-shot · Tokenizers

**Timeline:** 01/05/2027 - 01/10/2027

### [x] Topic: Local LLM
**Topics breakdown**
· Llama 3 models (GGUF format)
· llama-cpp-python bindings
· Text & chat completion
· JSON / structured output mode

**Timeline:** 01/11/2027 - 01/16/2027

### [x] Topic: LangChain Basics
**Topics breakdown**
· Prompt templates & variables
· Chains & prompt chaining
· LLM & HuggingFace integration
· Output parsers

**Timeline:** 01/17/2027 - 01/22/2027

### [x] Topic: Basic RAG Pipeline
**Topics breakdown**
· Document → Embed → Store
· Query → Retrieve → Generate
· Context window management
· Chunking & overlap strategies

**Timeline:** 01/23/2027 - 01/30/2027

### FEATURES YOU CAN BUILD

[ ] Simple chatbot with OpenAI API
[ ] Document Q&A using basic RAG
[ ] Semantic search engine
[ ] Text classification via embeddings
[ ] Content recommendation system
[ ] Local offline chatbot (Llama 3)
[ ] Multi-step prompt chain workflows
[ ] Vector-powered knowledge base
[ ] Embedding visualization dashboard
[ ] Batch text processing pipeline
[ ] HuggingFace model comparison tool

## LEVEL 2 — Production AI Engineering
02/01/2027 - 04/30/2027

### [ ] Topic: Harness Architecture & Agents
**Topics breakdown**
· 5-layer harness architecture pattern
· LangChain agents & tool calling
· Patterns: subagent, handoff, skill, router
· Agent cost & ROI estimation

**Timeline:** 02/01/2027 - 02/09/2027

### [ ] Topic: Advanced RAG & Evaluation
**Topics breakdown**
· RAGAS evaluation framework
· Modular RAG · Multi-modal RAG
· Semantic & hierarchical chunking
· Re-ranking · Citation & source tracking

**Timeline:** 02/10/2027 - 02/18/2027

### [ ] Topic: MCP & LangGraph
**Topics breakdown**
· FastMCP server implementation
· LangChain MCP Adapter
· LangGraph: state, edges, subgraphs
· Short & long-term memory stores

**Timeline:** 02/19/2027 - 02/27/2027

### [ ] Topic: Guardrails & Context Control
**Topics breakdown**
· Input validation & prompt injection defense
· Output scope enforcement & filtering
· "Answer from knowledge only" patterns
· Hallucination detection · "I don't know"

**Timeline:** 02/28/2027 - 03/08/2027

### [ ] Topic: Token Mgmt & Multi-Model
**Topics breakdown**
· Token budgeting & context compression
· Semantic caching strategies
· Model routing per capability (specialist)
· Multi-model ensemble & fallback chains

**Timeline:** 03/09/2027 - 03/17/2027

### [ ] Topic: Governance, Security & Eval
**Topics breakdown**
· OWASP Top 10 for LLM apps
· AI Risk Management Framework
· Human-in-the-loop patterns
· LangSmith · DeepEval · Responsible AI

**Timeline:** 03/18/2027 - 03/26/2027

### [ ] Topic: Reasoning & Structured Thinking
**Topics breakdown**
· Chain-of-thought & step display
· ReAct pattern (Reason + Act)
· Style & structure-aware generation
· Knowledge synthesis from context

**Timeline:** 03/27/2027 - 04/04/2027

### [ ] Topic: Tool Creation & Data Formats
**Topics breakdown**
· Python function & REST API tools
· PDF, DOCX, Excel, HTML readers
· Image generation & understanding
· OCR · Metadata · Search tools

**Timeline:** 04/05/2027 - 04/13/2027

### [ ] Topic: Context Engineering
**Topics breakdown**
· System prompt design patterns
· Dynamic context assembly
· RAG tuning & prompt construction
· Token-efficiency remediation

**Timeline:** 04/14/2027 - 04/30/2027

#### CLOUD / ENTERPRISE

### [ ] Topic: Cloud LLM Services
**Topics breakdown**
· OpenAI & Azure OpenAI API
· Claude API (Anthropic) · Gemini API
· API key management & rotation
· Endpoint routing & fallback

**Timeline:** 02/01/2027 - 03/16/2027

### [ ] Topic: Backend Service Architecture
**Topics breakdown**
· FastAPI & async Python services
· WebSocket streaming · Queue processing
· Database integration & caching layers
· Authentication & RBAC

**Timeline:** 03/17/2027 - 04/30/2027

#### EMBEDDED / EDGE

### [ ] Topic: Model Optimization
**Topics breakdown**
· ONNX Runtime conversion
· TensorRT & TFLite / TF Micro
· Model pruning & knowledge distillation
· Inference graph optimization

**Timeline:** 02/01/2027 - 03/01/2027

### [ ] Topic: Quantization
**Topics breakdown**
· INT8 / INT4 quantization techniques
· QLoRA / GPTQ / AWQ methods
· Calibration & accuracy trade-offs
· Memory footprint reduction

**Timeline:** 03/02/2027 - 03/30/2027

### [ ] Topic: Edge Hardware Platforms
**Topics breakdown**
· NVIDIA Jetson (Nano, Orin)
· Raspberry Pi + NPU HAT
· STM32 / NXP microcontrollers
· ESP32-S3 (keyword detection)

**Timeline:** 03/31/2027 - 04/30/2027

### FEATURES YOU CAN BUILD

**Agent & RAG**
[ ] Production chat assistant with tools
[ ] MCP-integrated AI agent
[ ] Knowledge-grounded QA + citations
[ ] Stateful conversation with memory
**Quality & Safety**
[ ] AI with visible reasoning steps
[ ] Guardrailed enterprise chatbot
[ ] "I don't know" aware responses
[ ] Custom style & structure output
**Infrastructure**
[ ] Multi-format document processor
[ ] Cost-optimized multi-model router
[ ] Cloud API-backed AI service
[ ] Edge-optimized local inference
[ ] Image generation & understanding
[ ] Offline-capable AI (no cloud needed)
[ ] Token-budget-aware assistant

## LEVEL 3 — Scale & Specialization
05/01/2027 - 08/31/2027

### [ ] Topic: Multi-Agent Orchestration
**Topics breakdown**
· Parallelization & orchestrator-worker
· Evaluator-optimizer pattern
· Planner-executor-verifier loop
· A2A protocol · Multi-agent comms

**Timeline:** 05/01/2027 - 06/09/2027

### [ ] Topic: Deep Agents & Advanced Reasoning
**Topics breakdown**
· Planning tool & virtual filesystem
· Tree of Thoughts & self-reflection
· Design generation from knowledge
· LangChain vs LangGraph vs Deep Agents

**Timeline:** 06/10/2027 - 07/19/2027

### [ ] Topic: Fine-Tuning & Adaptation
**Topics breakdown**
· LoRA / QLoRA training
· Instruction tuning & domain datasets
· RAG vs fine-tune decision matrix
· Specialist model per capability

**Timeline:** 07/20/2027 - 08/31/2027

#### CLOUD / ENTERPRISE

### [ ] Topic: Production Deployment
**Topics breakdown**
· Docker & Kubernetes orchestration
· CI/CD for ML pipelines
· Blue-green / canary releases
· Infrastructure as code

**Timeline:** 05/01/2027 - 05/30/2027

### [ ] Topic: Latency & Performance
**Topics breakdown**
· SSE & WebSocket streaming
· Connection pooling & async patterns
· Semantic caching layers
· Model serving: vLLM, TGI · Load balancing

**Timeline:** 05/31/2027 - 06/29/2027

### [ ] Topic: Monitoring & Observability
**Topics breakdown**
· Latency, throughput, error metrics
· Distributed tracing & alerts
· SLA management & cost dashboards
· AIOps & PromptOps observability

**Timeline:** 06/30/2027 - 07/29/2027

### [ ] Topic: Enterprise Integration
**Topics breakdown**
· Multi-tenant architecture
· SSO & identity management
· Data privacy (GDPR, SOC2) · Audit
· API gateway · Cost allocation

**Timeline:** 07/30/2027 - 08/31/2027

#### EMBEDDED / EDGE

### [ ] Topic: Autonomous Systems
**Topics breakdown**
· Decision loop architecture
· Safety constraints & fallback logic
· Sensor fusion (camera, LiDAR, IMU)
· Real-time inference scheduling

**Timeline:** 05/01/2027 - 06/09/2027

### [ ] Topic: RTOS & System Integration
**Topics breakdown**
· FreeRTOS / Zephyr RTOS
· Firmware ML pipeline
· OTA model updates
· Power & thermal management

**Timeline:** 06/10/2027 - 07/19/2027

### [ ] Topic: Edge-Cloud Hybrid
**Topics breakdown**
· Edge-first with cloud fallback
· Model synchronization & versioning
· Federated learning basics
· Bandwidth-aware inference routing

**Timeline:** 07/20/2027 - 08/31/2027

### FEATURES YOU CAN BUILD

**Advanced AI**
[ ] Autonomous multi-agent system
[ ] Self-correcting AI pipeline
[ ] Domain copilot + human oversight
[ ] Design-generating AI from knowledge
[ ] Fine-tuned domain specialist model
**Production Scale**
[ ] Containerized AI microservice (K8s)
[ ] Low-latency streaming assistant
[ ] Enterprise multi-tenant AI platform
[ ] Robot / autonomous machine AI
[ ] Edge-cloud hybrid intelligence
[ ] Complex knowledge synthesis & Q&A
[ ] Full AIOps observability platform

---

## Capstone: AI Assistant Platform

- Knowledge-grounded QA · Reasoning steps · Context-aware synthesis · Custom style
- Multi-format tools · Image gen · Local + Cloud dual execution · Embedded deploy
