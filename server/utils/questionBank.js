const QUESTION_BANK = {
  DSA: [
    { difficulty: "Easy", question: "Given an array, how would you remove duplicates while preserving insertion order?" },
    { difficulty: "Easy", question: "Explain time complexity and compare O(n) vs O(log n) with one practical example." },
    { difficulty: "Easy", question: "How do arrays and linked lists differ for insertion and deletion operations?" },
    { difficulty: "Easy", question: "When would you choose BFS over DFS for a graph traversal problem?" },
    { difficulty: "Easy", question: "How would you validate balanced parentheses using a stack?" },
    { difficulty: "Easy", question: "What is a two-pointer approach and where is it most effective?" },
    { difficulty: "Easy", question: "How would you merge two sorted arrays in linear time?" },
    { difficulty: "Easy", question: "How do prefix sums help answer range-sum queries quickly?" },
    { difficulty: "Medium", question: "How would you detect a cycle in a linked list, and why does your approach work?" },
    { difficulty: "Medium", question: "Design an LRU cache and explain the data structures used for O(1) operations." },
    { difficulty: "Medium", question: "How would you design a rate limiter using queues or token buckets?" },
    { difficulty: "Medium", question: "How would you find all anagrams of a pattern inside a long string?" },
    { difficulty: "Medium", question: "How would you solve the longest substring without repeating characters problem?" },
    { difficulty: "Medium", question: "How would you implement top-k frequent elements efficiently?" },
    { difficulty: "Medium", question: "How would you perform level-order traversal and compute max width of a binary tree?" },
    { difficulty: "Medium", question: "How would you detect and merge overlapping intervals with optimal complexity?" },
    { difficulty: "Medium", question: "How would you design an algorithm to detect a duplicate number without extra space?" },
    { difficulty: "Hard", question: "How would you optimize a shortest path solution for very large sparse graphs?" },
    { difficulty: "Hard", question: "Compare top-down and bottom-up dynamic programming with a non-trivial example." },
    { difficulty: "Hard", question: "How would you design a segment tree for dynamic range minimum queries and updates?" },
    { difficulty: "Hard", question: "How would you solve maximum flow and where would you apply it in real systems?" },
    { difficulty: "Hard", question: "How do you optimize union-find with path compression and union by rank?" },
    { difficulty: "Hard", question: "How would you solve word ladder at scale with bidirectional BFS?" },
    { difficulty: "Hard", question: "How would you handle DP state explosion in bitmask dynamic programming?" },
    { difficulty: "Hard", question: "How would you design a suffix array or trie-based search for autocomplete?" },
    { difficulty: "Medium", question: "How would you find the k-th largest element in a stream of numbers?" },
    { difficulty: "Easy", question: "When should you prefer a hash map over a balanced BST?" },
    { difficulty: "Hard", question: "How would you solve a sliding window maximum problem efficiently?" }
  ],
  "Web Dev": [
    { difficulty: "Easy", question: "Explain how browser rendering works from HTML parse to paint." },
    { difficulty: "Easy", question: "What is CORS and how would you fix a CORS issue in production?" },
    { difficulty: "Easy", question: "What is the difference between localStorage, sessionStorage, and cookies?" },
    { difficulty: "Easy", question: "How would you improve first-contentful paint on a React landing page?" },
    { difficulty: "Easy", question: "What is event bubbling and capturing, and when does it matter?" },
    { difficulty: "Easy", question: "How do HTTP methods map to CRUD operations in REST APIs?" },
    { difficulty: "Easy", question: "How do you prevent common XSS vulnerabilities in frontend apps?" },
    { difficulty: "Easy", question: "How would you structure reusable UI components for a design system?" },
    { difficulty: "Medium", question: "How would you design pagination and filtering for a large API dataset?" },
    { difficulty: "Medium", question: "How do you optimize React re-renders in a component tree?" },
    { difficulty: "Medium", question: "How would you implement optimistic UI updates with rollback on API failure?" },
    { difficulty: "Medium", question: "How would you implement secure refresh token rotation in a web app?" },
    { difficulty: "Medium", question: "How would you design API versioning without breaking existing clients?" },
    { difficulty: "Medium", question: "How would you prevent race conditions in concurrent frontend data fetching?" },
    { difficulty: "Medium", question: "How would you profile and fix memory leaks in a long-lived SPA?" },
    { difficulty: "Medium", question: "How would you design idempotent write endpoints for flaky network retries?" },
    { difficulty: "Medium", question: "How would you implement server-side form validation with detailed error mapping?" },
    { difficulty: "Hard", question: "Design a scalable real-time notification system for web clients." },
    { difficulty: "Hard", question: "How would you secure JWT-based auth in a SPA plus API architecture?" },
    { difficulty: "Hard", question: "How would you design multi-region deployment for low-latency web APIs?" },
    { difficulty: "Hard", question: "How would you architect a feature-flag platform for gradual rollouts?" },
    { difficulty: "Hard", question: "How would you design schema evolution for zero-downtime database migrations?" },
    { difficulty: "Hard", question: "How would you build an audit trail system for compliance-heavy apps?" },
    { difficulty: "Hard", question: "How would you implement backpressure in high-throughput websocket services?" },
    { difficulty: "Hard", question: "How would you design a secure file upload pipeline with malware scanning?" },
    { difficulty: "Medium", question: "What caching strategy would you apply for dynamic SSR pages?" },
    { difficulty: "Easy", question: "Difference between debounce and throttle with a real UI example?" },
    { difficulty: "Hard", question: "How would you design multi-tenant RBAC for a SaaS web platform?" }
  ],
  "Core CS": [
    { difficulty: "Easy", question: "Explain process vs thread and when context switching becomes expensive." },
    { difficulty: "Easy", question: "What is normalization in DBMS and when would you denormalize?" },
    { difficulty: "Easy", question: "What are ACID properties and why are they important?" },
    { difficulty: "Easy", question: "Difference between compilation and interpretation with practical implications?" },
    { difficulty: "Easy", question: "What is a race condition and how can mutexes help?" },
    { difficulty: "Easy", question: "How do DNS resolution and caching work at a high level?" },
    { difficulty: "Easy", question: "What is the difference between symmetric and asymmetric encryption?" },
    { difficulty: "Easy", question: "How do HTTP and HTTPS differ from a security perspective?" },
    { difficulty: "Medium", question: "How do indexes improve query performance, and when can they hurt?" },
    { difficulty: "Medium", question: "Explain deadlock conditions and strategies to prevent deadlocks." },
    { difficulty: "Medium", question: "How would you compare scheduling algorithms like round robin and priority scheduling?" },
    { difficulty: "Medium", question: "What happens during context switching and how does it impact throughput?" },
    { difficulty: "Medium", question: "How would you explain write-ahead logging and crash recovery?" },
    { difficulty: "Medium", question: "How do consistent hashing and virtual nodes improve distributed cache behavior?" },
    { difficulty: "Medium", question: "How would you design a lock-free queue at a conceptual level?" },
    { difficulty: "Medium", question: "How do quorum reads and writes improve distributed data consistency?" },
    { difficulty: "Medium", question: "How does garbage collection strategy affect latency-sensitive systems?" },
    { difficulty: "Hard", question: "Compare TCP congestion control approaches and real-world trade-offs." },
    { difficulty: "Hard", question: "How would you design leader election in a distributed system?" },
    { difficulty: "Hard", question: "How would you design exactly-once processing in an event-driven architecture?" },
    { difficulty: "Hard", question: "How would you tune B-tree and LSM-tree storage for read-heavy workloads?" },
    { difficulty: "Hard", question: "How would you reason about consensus protocols like Raft under partitions?" },
    { difficulty: "Hard", question: "How do you model tail latency and apply mitigation strategies at scale?" },
    { difficulty: "Hard", question: "How would you design a globally distributed database replication strategy?" },
    { difficulty: "Hard", question: "How would you implement secure key rotation in a distributed platform?" },
    { difficulty: "Medium", question: "What is virtual memory and how does paging affect performance?" },
    { difficulty: "Easy", question: "Difference between strong and eventual consistency with examples?" },
    { difficulty: "Hard", question: "How would you reason about CAP theorem in a critical payment service?" }
  ],
  HR: [
    { difficulty: "Easy", question: "Tell me about a project where you took ownership from start to finish." },
    { difficulty: "Easy", question: "How do you prioritize tasks when multiple deadlines conflict?" },
    { difficulty: "Easy", question: "Describe your approach to planning your first 30 days in a new role." },
    { difficulty: "Easy", question: "Tell me about a time you learned a new technology quickly." },
    { difficulty: "Easy", question: "How do you communicate progress and blockers to stakeholders?" },
    { difficulty: "Easy", question: "What motivates you to do your best work consistently?" },
    { difficulty: "Easy", question: "Describe a time you had to adapt after requirements changed suddenly." },
    { difficulty: "Easy", question: "How do you ensure quality when deadlines are tight?" },
    { difficulty: "Medium", question: "Describe a time you received tough feedback and what changed afterward." },
    { difficulty: "Medium", question: "How do you handle disagreement with a senior engineer or manager?" },
    { difficulty: "Medium", question: "Tell me about a project where your initial approach failed and you pivoted." },
    { difficulty: "Medium", question: "How have you handled competing priorities from product and engineering?" },
    { difficulty: "Medium", question: "Describe a situation where you improved a weak team process." },
    { difficulty: "Medium", question: "How do you mentor junior teammates while delivering your own work?" },
    { difficulty: "Medium", question: "Tell me about a conflict between speed and quality and your decision." },
    { difficulty: "Medium", question: "Describe a decision you made using data that changed project direction." },
    { difficulty: "Medium", question: "How do you recover trust after making a visible mistake?" },
    { difficulty: "Hard", question: "Describe a high-impact failure you handled and your recovery strategy." },
    { difficulty: "Hard", question: "How would you lead a team through an ambiguous project with short deadlines?" },
    { difficulty: "Hard", question: "Tell me about a time you managed a major production incident end-to-end." },
    { difficulty: "Hard", question: "How would you influence leadership when your technical recommendation is rejected?" },
    { difficulty: "Hard", question: "Describe a time you had to make a difficult trade-off with incomplete information." },
    { difficulty: "Hard", question: "How have you driven cross-team alignment in a politically complex environment?" },
    { difficulty: "Hard", question: "Explain a strategic initiative you owned that changed business outcomes." },
    { difficulty: "Hard", question: "How would you handle sustained underperformance from a critical team member?" },
    { difficulty: "Medium", question: "Give an example of mentoring someone and measuring their improvement." },
    { difficulty: "Easy", question: "Why are you a good fit for this role based on your recent work?" },
    { difficulty: "Hard", question: "Tell me about a decision where business and engineering goals conflicted." }
  ]
};

const ADDITIONAL_DOMAIN_QUESTIONS = {
  JavaScript: [
    { difficulty: "Easy", question: "Explain the difference between var, let, and const with practical scoping examples." },
    { difficulty: "Easy", question: "What is event delegation in JavaScript and why is it useful?" },
    { difficulty: "Medium", question: "How does the JavaScript event loop handle microtasks and macrotasks?" },
    { difficulty: "Medium", question: "How would you prevent memory leaks in long-running browser applications?" },
    { difficulty: "Hard", question: "How would you build a custom Promise implementation with chaining support?" },
    { difficulty: "Hard", question: "How would you optimize bundle runtime performance for a large JS application?" }
  ],
  Python: [
    { difficulty: "Easy", question: "What are Python list comprehensions and when would you avoid them?" },
    { difficulty: "Easy", question: "Explain Python mutability with examples of common pitfalls." },
    { difficulty: "Medium", question: "How do generators improve memory efficiency in data processing pipelines?" },
    { difficulty: "Medium", question: "How would you structure Python modules and packages in a scalable project?" },
    { difficulty: "Hard", question: "How would you tune concurrency in Python for IO-bound vs CPU-bound workloads?" },
    { difficulty: "Hard", question: "How would you design robust retry and timeout handling for Python services?" }
  ],
  Java: [
    { difficulty: "Easy", question: "Explain the differences between JDK, JRE, and JVM." },
    { difficulty: "Easy", question: "What is the purpose of interfaces in Java?" },
    { difficulty: "Medium", question: "How does Java garbage collection work, and when does tuning matter?" },
    { difficulty: "Medium", question: "How would you design thread-safe code using synchronized blocks and locks?" },
    { difficulty: "Hard", question: "How would you design high-throughput Java services with minimal GC pauses?" },
    { difficulty: "Hard", question: "Compare CompletableFuture-based async flow with reactive streams in Java." }
  ],
  "C++": [
    { difficulty: "Easy", question: "What are pointers and references in C++, and when should each be used?" },
    { difficulty: "Easy", question: "Explain stack vs heap allocation in C++." },
    { difficulty: "Medium", question: "How does RAII improve reliability in resource management?" },
    { difficulty: "Medium", question: "What are move semantics and why are they important for performance?" },
    { difficulty: "Hard", question: "How would you debug and optimize a C++ application with heavy memory churn?" },
    { difficulty: "Hard", question: "How would you design lock-free data structures safely in modern C++?" }
  ],
  "Object-Oriented Programming": [
    { difficulty: "Easy", question: "Explain encapsulation, inheritance, polymorphism, and abstraction with examples." },
    { difficulty: "Easy", question: "When is composition preferred over inheritance?" },
    { difficulty: "Medium", question: "How would you refactor a God object into cohesive classes?" },
    { difficulty: "Medium", question: "How would you apply SOLID principles to improve maintainability?" },
    { difficulty: "Hard", question: "How would you model complex domain behavior while avoiding over-engineering?" },
    { difficulty: "Hard", question: "How would you design an extensible plugin architecture using OOP patterns?" }
  ],
  "Frontend Development": [
    { difficulty: "Easy", question: "How would you improve accessibility for forms, buttons, and keyboard navigation?" },
    { difficulty: "Easy", question: "What causes layout shift and how would you reduce it?" },
    { difficulty: "Medium", question: "How would you design reusable component APIs for a frontend design system?" },
    { difficulty: "Medium", question: "How would you manage client-side state for a medium-to-large app?" },
    { difficulty: "Hard", question: "How would you optimize rendering and interaction performance on low-end devices?" },
    { difficulty: "Hard", question: "How would you architect frontend observability for errors and UX metrics?" }
  ],
  "Backend Development": [
    { difficulty: "Easy", question: "What is the difference between stateless and stateful backend services?" },
    { difficulty: "Easy", question: "How would you validate and sanitize API input securely?" },
    { difficulty: "Medium", question: "How would you implement idempotent APIs for payment-like operations?" },
    { difficulty: "Medium", question: "How would you design role-based access control for backend endpoints?" },
    { difficulty: "Hard", question: "How would you design a fault-tolerant service under partial dependency failures?" },
    { difficulty: "Hard", question: "How would you tune backend throughput under high concurrency?" }
  ],
  "Full Stack Development": [
    { difficulty: "Easy", question: "How would you structure a full-stack project for maintainability and scale?" },
    { difficulty: "Easy", question: "How do you manage auth state across frontend and backend?" },
    { difficulty: "Medium", question: "How would you design end-to-end error handling and user-friendly error states?" },
    { difficulty: "Medium", question: "How would you implement caching across browser, CDN, and server layers?" },
    { difficulty: "Hard", question: "How would you plan zero-downtime deployment for a full-stack application?" },
    { difficulty: "Hard", question: "How would you diagnose and fix cross-layer performance bottlenecks?" }
  ],
  "Database (SQL / NoSQL)": [
    { difficulty: "Easy", question: "When would you choose SQL over NoSQL, and vice versa?" },
    { difficulty: "Easy", question: "What are database indexes and how do they improve query speed?" },
    { difficulty: "Medium", question: "How would you design schema evolution without downtime?" },
    { difficulty: "Medium", question: "How would you tune slow queries in a production database?" },
    { difficulty: "Hard", question: "How would you design multi-region replication with consistency trade-offs?" },
    { difficulty: "Hard", question: "How would you plan backup, restore, and disaster recovery for critical data?" }
  ],
  "Machine Learning": [
    { difficulty: "Easy", question: "Explain the difference between supervised and unsupervised learning." },
    { difficulty: "Easy", question: "What is overfitting and how can regularization help?" },
    { difficulty: "Medium", question: "How would you evaluate a classification model beyond accuracy?" },
    { difficulty: "Medium", question: "How would you build a feature engineering pipeline for tabular data?" },
    { difficulty: "Hard", question: "How would you monitor model drift and trigger retraining in production?" },
    { difficulty: "Hard", question: "How would you design a scalable batch + online ML inference architecture?" }
  ],
  "Artificial Intelligence": [
    { difficulty: "Easy", question: "What is the difference between AI, ML, and deep learning?" },
    { difficulty: "Easy", question: "How would you explain prompt engineering to a non-technical audience?" },
    { difficulty: "Medium", question: "How would you evaluate response quality for an LLM-based assistant?" },
    { difficulty: "Medium", question: "How would you reduce hallucinations in AI-generated responses?" },
    { difficulty: "Hard", question: "How would you design guardrails for safe and reliable AI applications?" },
    { difficulty: "Hard", question: "How would you architect retrieval-augmented generation for enterprise knowledge?" }
  ],
  DevOps: [
    { difficulty: "Easy", question: "What is CI/CD and why is it essential in modern development?" },
    { difficulty: "Easy", question: "How would you use environment variables safely across environments?" },
    { difficulty: "Medium", question: "How would you design deployment pipelines with rollback support?" },
    { difficulty: "Medium", question: "How would you monitor service health and alert on critical regressions?" },
    { difficulty: "Hard", question: "How would you design autoscaling strategy for unpredictable traffic?" },
    { difficulty: "Hard", question: "How would you improve reliability using SLOs, error budgets, and incident playbooks?" }
  ]
};

Object.assign(QUESTION_BANK, {
  ...ADDITIONAL_DOMAIN_QUESTIONS,
  "Data Structures & Algorithms": QUESTION_BANK.DSA,
  "HR / Behavioral": QUESTION_BANK.HR
});

const DOMAIN_ALIASES = {
  DSA: "Data Structures & Algorithms",
  "Web Dev": "Full Stack Development",
  "Core CS": "Object-Oriented Programming",
  HR: "HR / Behavioral"
};

const DIFFICULTY_PRIORITY = {
  Easy: ["Easy", "Medium", "Hard"],
  Medium: ["Medium", "Easy", "Hard"],
  Hard: ["Hard", "Medium", "Easy"]
};

const shuffle = (items) => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const personalize = (question, experience) => {
  if (!experience) return question;
  return `${question} Keep your answer scoped for a ${experience} candidate.`;
};

export const buildSessionQuestionPool = ({ domain, difficulty, experience, count = 12 }) => {
  const resolvedDomain = DOMAIN_ALIASES[domain] || domain;
  const bank = QUESTION_BANK[resolvedDomain] || [];
  const priority = DIFFICULTY_PRIORITY[difficulty] || ["Medium", "Easy", "Hard"];

  const ordered = priority.flatMap((level) =>
    shuffle(bank.filter((item) => item.difficulty === level))
  );

  const uniqueQuestions = [];
  for (const item of ordered) {
    const text = personalize(item.question, experience);
    if (!uniqueQuestions.includes(text)) {
      uniqueQuestions.push(text);
    }
  }

  return shuffle(uniqueQuestions).slice(0, Math.max(count, 5));
};
