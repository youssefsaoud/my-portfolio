/**
 * Case-study content. Every statement is taken from the project's README, code or git history
 * (Orqestra: youssefsaoud/orqestra main @ 36e0861; E-Commerce: youssefsaoud/ecommerce-rest-api
 * main @ 8131289; Dev Job Radar: youssefsaoud/dev-job-radar main @ ae7dabc).
 */
import type { CaseStudyMeta } from './case-study-seo';

export interface CaseStudy {
  slug: CaseStudyMeta['slug'];
  name: string;
  kicker: string;
  problem: string;
  role: string;
  chips: string[];
  links: { label: string; href: string }[];
  summary: { problem: string; role: string; decision: string; result: string; stack: string };
  architecture: {
    title: string;
    intro: string;
    /** Orqestra reuses the interactive request trace instead of a list of nodes. */
    requestTrace?: boolean;
    nodes?: { name: string; detail: string }[];
    note?: string;
  };
  dataModel: {
    title: string;
    intro: string;
    entities: { name: string; fields: string[] }[];
    relations: string[];
  };
  hardPart: {
    title: string;
    problem: string[];
    code: { language: 'java' | 'python'; file: string; source: string };
    solution: string[];
  };
  tradeoffs: { topic: string; chose: string; rejected: string; why: string }[];
  testing: string[];
  delivery: string[];
  next: string[];
}

export const CASE_STUDY_CONTENT: Record<CaseStudy['slug'], CaseStudy> = {
  orqestra: {
    slug: 'orqestra',
    name: 'Orqestra',
    kicker: 'Full-stack business application',
    problem:
      'A B2B team has to coordinate client projects, vendor outreach and quotations in one place.',
    role: 'Solo project, design to deployment',
    chips: ['Java 21', 'Spring Boot', 'Spring Security', 'Angular', 'PostgreSQL', 'Flyway'],
    links: [
      { label: 'Live demo, read-only', href: 'https://orqestra-showcase.pages.dev' },
      { label: 'Source code', href: 'https://github.com/youssefsaoud/orqestra' },
    ],
    summary: {
      problem:
        'Projects, vendor outreach, quotations, documents and team responsibilities live in one workspace, with access that depends on role.',
      role: 'Solo project: Spring Boot backend, Angular frontend, schema migrations and the read-only showcase.',
      decision:
        'Roles and ownership are enforced in backend services and Spring Security, so the UI is never the only gate.',
      result:
        'Admin, Manager and Associate each see their own scope, and a live read-only showcase runs the real application.',
      stack:
        'Java 21 · Spring Boot 3.3 · Spring Security · Spring Data JPA · PostgreSQL · Flyway V1–V13 · Angular 16 · ECharts',
    },
    architecture: {
      title: 'One request, end to end',
      intro:
        'A modular monolith organized by business capability. REST controllers accept validated DTOs, Spring Security checks authentication, and application services enforce ownership and role rules.',
      requestTrace: true,
    },
    dataModel: {
      title: 'Clients and vendors share one model',
      intro:
        'A company can be a client, a vendor or both. Projects connect a client to vendor assignments, and every quotation belongs to one assignment.',
      entities: [
        { name: 'companies', fields: ['name', 'industry, website, phone'] },
        { name: 'company_roles', fields: ['company_id', 'role: CLIENT or VENDOR'] },
        { name: 'projects', fields: ['client_id', 'assigned_associate_id', 'budget, currency, status'] },
        { name: 'project_vendors', fields: ['project_id', 'vendor_id', 'outreach status'] },
        { name: 'quotations', fields: ['project_vendor_id', 'revision_number', 'currency, selected'] },
        { name: 'interactions', fields: ['project_id', 'project_vendor_id', 'quotation_id'] },
        { name: 'project_documents', fields: ['project_id', 'quotation_id (optional)', 'storage_key, uploaded_by'] },
        { name: 'employee_invitations', fields: ['token_hash (unique)', 'status, expiry', 'invited_by'] },
      ],
      relations: [
        'A company can be a client, a vendor or both (one role row each)',
        'A client company has many projects; each project has at most one assigned associate',
        'A project has many vendor assignments, each pointing to a vendor company',
        'An assignment has numbered quotation revisions, with at most one selected',
        'Activities can link to a project, an assignment and a quotation; documents belong to a project and can attach to a quotation',
        'An invitation is created by an Admin and becomes an app user once accepted',
      ],
    },
    hardPart: {
      title: 'Accepting an invitation exactly once',
      problem: [
        'Admins invite Managers and Associates by email. The activation link carries a single-use token. If two requests use the same link at the same time, only one of them may create the account.',
      ],
      code: {
        language: 'java',
        file: 'InvitationRepository.java and InvitationTransactions.java (shortened)',
        source: `@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select i from EmployeeInvitation i where i.tokenHash = :hash")
Optional<EmployeeInvitation> lockByHash(@Param("hash") String hash);

@Transactional
public void accept(Accept request) {
    EmployeeInvitation i = usable(request.token());
    ensureNoAccount(i.normalizedEmail);
    // … password rules …
    users.saveAndFlush(new User(i.fullName, i.email, encoder.encode(request.password()), i.role));
    i.status = "ACCEPTED"; i.acceptedAt = Instant.now();
}`,
      },
      solution: [
        'The token is looked up by its hash and the invitation row is locked with PESSIMISTIC_WRITE. Status and expiry are checked under that lock, and the account is created and the invitation marked accepted in the same transaction. A second request waits, then finds the invitation no longer pending.',
        'An integration test sends concurrent acceptances for one invitation and checks that exactly one user is created.',
      ],
    },
    tradeoffs: [
      {
        topic: 'Invitation email',
        chose: 'Save the invitation first, then submit the email outside the transaction and record SENT or FAILED',
        rejected: 'Sending the email inside the invitation transaction',
        why: 'An SMTP failure stays visible and the saved invitation can be resent safely',
      },
      {
        topic: 'Activation tokens',
        chose: 'Store only token hashes; resending rotates the token',
        rejected: 'Storing plaintext tokens',
        why: 'The database never holds a usable activation link',
      },
      {
        topic: 'Money in several currencies',
        chose: 'Keep USD, EUR and MAD totals separate',
        rejected: 'One combined total',
        why: 'There is no conversion, so amounts in different currencies are never added together',
      },
    ],
    testing: [
      'Backend: JUnit 5, Spring Boot Test and Mockito. Security tests and invitation lifecycle tests use real HTTP requests: expiry, revocation, reuse, concurrent acceptance and token rotation.',
      'Also covered: ownership, quotation workflows, role-scoped aggregates and upload validation.',
      'Frontend: Jasmine and Karma for authentication routing, Admin-only navigation, invitation forms and currency rendering.',
    ],
    delivery: [
      'GitHub Actions runs mvn verify against a PostgreSQL service and builds the Angular app on pushes and pull requests to main.',
      'Docker Compose runs the full app locally; Flyway applies V1–V13 and Hibernate validates the schema.',
      'The public showcase serves Angular on Cloudflare Pages. Its backend only accepts read requests and login, and uses a read-only database role.',
    ],
    next: [
      'A full audit trail: project history currently records creation and last-update times only.',
      'Move uploaded documents from the local filesystem to object storage.',
      'Upgrade the frontend from Angular 16 to a current release.',
    ],
  },

  'ecommerce-checkout': {
    slug: 'ecommerce-checkout',
    name: 'E-Commerce checkout',
    kicker: 'Transactional backend',
    problem: 'Two buyers racing for the last unit in stock must never both check out.',
    role: 'Solo project',
    chips: ['Java 21', 'Spring Boot', 'Spring Security', 'PostgreSQL', 'Flyway', 'Testcontainers'],
    links: [{ label: 'Source code', href: 'https://github.com/youssefsaoud/ecommerce-rest-api' }],
    summary: {
      problem: 'A small online store: catalog, JWT authentication, carts and orders, where checkout must not oversell.',
      role: 'Solo project: API design, persistence, security and tests.',
      decision:
        'Lock the cart and product rows (pessimistic write, fixed order), then deduct stock and create the order in one transaction.',
      result:
        'An integration test makes two checkouts wait on a real PostgreSQL row lock; exactly one buys the last unit.',
      stack:
        'Java 21 · Spring Boot 4.1 · Spring Security + JWT · Spring Data JPA · PostgreSQL 18 · Flyway · Testcontainers',
    },
    architecture: {
      title: 'Layered, feature by feature',
      intro:
        'Code is grouped by feature: auth, user, category, product, cart and order. Controllers translate requests into DTOs, services enforce business rules, and repositories persist entities.',
      nodes: [
        { name: 'JWT filter', detail: 'Stateless authentication' },
        { name: 'Controllers', detail: 'DTOs and Bean Validation' },
        { name: 'Services', detail: 'Business rules and transactions' },
        { name: 'Repositories', detail: 'Spring Data JPA' },
        { name: 'PostgreSQL', detail: 'Row locks held until commit' },
      ],
      note: 'Flyway owns the schema; Hibernate runs with ddl-auto=validate.',
    },
    dataModel: {
      title: 'Seven tables',
      intro: 'Orders keep the price paid, so later price changes do not rewrite history.',
      entities: [
        { name: 'users', fields: ['email', 'password (BCrypt)'] },
        { name: 'category', fields: ['name'] },
        { name: 'product', fields: ['price', 'quantity', 'category_id'] },
        { name: 'cart', fields: ['user_id (unique)'] },
        { name: 'cart_item', fields: ['cart_id', 'product_id', 'quantity'] },
        { name: 'orders', fields: ['user_id', 'total_amount', 'created_at'] },
        { name: 'order_item', fields: ['order_id', 'product_id', 'quantity, price'] },
      ],
      relations: [
        'A user has at most one cart and many orders',
        'A category groups many products',
        'A cart has many items, each pointing to a product',
        'An order has many items, each pointing to a product and storing the purchase price',
      ],
    },
    hardPart: {
      title: 'Two buyers, one unit',
      problem: [
        'Before this change, checkout read the cart, checked each product’s stock, then deducted it, with no locks. Two buyers checking out at the same moment could both pass the stock check for the last unit.',
      ],
      code: {
        language: 'java',
        file: 'OrderService.java, checkout (shortened)',
        source: `Cart cart = cartRepository.findByUserForUpdate(user).orElse(null);
// …
// The cart lock serializes repeated checkout requests for the same cart.
// Lock distinct products in ID order across every checkout to reduce deadlocks.
List<Product> products = cart.getItems().stream().map(CartItem::getProduct)
        .distinct().sorted(Comparator.comparing(Product::getId)).toList();
for (Product product : products) {
    // Products may already be managed after loading the cart. Refresh under the
    // lock so a waiting transaction sees the preceding buyer's committed stock.
    entityManager.refresh(product, LockModeType.PESSIMISTIC_WRITE);
}`,
      },
      solution: [
        'Checkout now runs in one transaction. It locks the cart, then each product in ascending ID order, re-reading stock under the lock. Duplicate cart lines are added up before the stock check. A competing buyer waits, then sees the committed remaining stock.',
        'Insufficient stock returns 409 Conflict and leaves stock, orders and the cart unchanged.',
      ],
    },
    tradeoffs: [
      {
        topic: 'Schema management',
        chose: 'Versioned Flyway migrations, with Hibernate set to validate',
        rejected: 'Hibernate ddl-auto=update, used before this change',
        why: 'Flyway owns the schema, and every later change is a new versioned migration',
      },
      {
        topic: 'Existing databases',
        chose: 'baseline-on-migrate=false, with a manual adoption procedure',
        rejected: 'Automatic baselining',
        why: 'Starting against an unknown schema fails safely instead of assuming it is correct',
      },
      {
        topic: 'First migration',
        chose: 'V1 matches the existing JPA schema, including no database-level unique email',
        rejected: 'Silently changing the schema in V1',
        why: 'The baseline describes what exists; changes belong in later migrations',
      },
    ],
    testing: [
      'Unit tests with Mockito cover authentication, cart and order behavior, including lock ordering and duplicate-line stock validation.',
      'MVC tests cover pagination defaults, sorting and invalid input.',
      'PostgresIntegrationTest runs against PostgreSQL 18 in Testcontainers with Flyway: concurrent checkout, rollback with 409, JWT, ownership, order history and pagination.',
    ],
    delivery: [
      'Multi-stage Dockerfile: Maven build, then a JRE image running as a non-root user.',
      'Docker Compose starts the API after a PostgreSQL health check, with a persistent volume.',
      'Not deployed publicly, and the repository has no CI pipeline yet.',
    ],
    next: [
      'Add a database unique constraint on email in a new migration; uniqueness is only checked in the service today.',
      'Add an administrator role for catalog writes, which any authenticated user can make today.',
      'Run the Testcontainers suite in CI on every push.',
    ],
  },

  'dev-job-radar': {
    slug: 'dev-job-radar',
    name: 'Dev Job Radar',
    kicker: 'Developer automation',
    problem:
      'The same job posted on several boards shows up twice and buries the relevant ones.',
    role: 'Solo project',
    chips: ['Python', 'SQLite', 'HTTPX', 'BeautifulSoup', 'Typer', 'pytest'],
    links: [{ label: 'Source code', href: 'https://github.com/youssefsaoud/dev-job-radar' }],
    summary: {
      problem: 'Several search terms, locations and boards return the same postings again and again.',
      role: 'Solo project.',
      decision:
        'Normalize listings into one model, dedupe by source ID and content, score relevance with clear rules.',
      result:
        'One record per posting across overlapping searches, and statuses you set survive later scrapes.',
      stack: 'Python 3.12 · Typer · Pydantic · HTTPX · BeautifulSoup · SQLite · pytest',
    },
    architecture: {
      title: 'A pipeline behind one command',
      intro: 'The dev-job-radar scrape command runs every configured search and passes each posting through the same steps.',
      nodes: [
        { name: 'config.yaml', detail: 'Terms, locations, sites, profile' },
        { name: 'Scrapers', detail: 'LinkedIn, Indeed and four more boards' },
        { name: 'Job model', detail: 'Normalized, shared fields' },
        { name: 'Scoring', detail: 'Keyword tiers, dealbreakers' },
        { name: 'SQLite', detail: 'Dedup, statuses, exports' },
      ],
      note: 'Optional notifications: Telegram, email, Slack, Discord and macOS.',
    },
    dataModel: {
      title: 'Two tables',
      intro: 'Kept small on purpose: one table for postings, one log of scrape runs. They are not linked by foreign keys.',
      entities: [
        { name: 'jobs', fields: ['dedup_key (unique)', 'content_key', 'score, status'] },
        { name: 'scrape_runs', fields: ['site, search_term, location', 'jobs_found, jobs_new', 'error'] },
      ],
      relations: [
        'dedup_key: a hash of source and source job ID',
        'content_key: a fingerprint of title, company, location, posting date and description',
        'status: new, applied, rejected, interview, offer or filtered',
      ],
    },
    hardPart: {
      title: 'The same posting, many times in one run',
      problem: [
        'One scrape runs every search term against every location and site, concurrently. Overlapping searches return the same posting more than once in a single run.',
      ],
      code: {
        language: 'python',
        file: 'models.py and cli.py (shortened)',
        source: `@computed_field
@property
def dedup_key(self) -> str:
    raw = f"{self.source.value}:{self.source_id}"
    return hashlib.sha256(raw.encode()).hexdigest()[:16]

for job in jobs:
    if job.dedup_key in seen_dedup_keys:
        total_run_dedup_skipped += 1
        continue
    seen_dedup_keys.add(job.dedup_key)

    job.search_term = search_term
    score, breakdown = scorer.score(job)`,
      },
      solution: [
        'Each run keeps the set of keys it has already seen and skips repeats before scoring. Scoring moved out of the scraper threads into this loop, so a posting is scored once per run.',
        'In the database, dedup_key is unique, and a content fingerprint catches the same posting under a different ID when the description is long enough.',
      ],
    },
    tradeoffs: [
      {
        topic: 'Indeed date filter',
        chose: 'No server-side dateOnIndeed filter; recency comes from parsed posting dates',
        rejected: 'Filtering by date in the Indeed query',
        why: 'That filter can under-return results for Morocco',
      },
      {
        topic: 'Content matching',
        chose: 'Match by content only when the description is longer than 100 characters',
        rejected: 'Content matching on every posting',
        why: 'The fingerprint is only trusted when there is enough description text',
      },
      {
        topic: 'Re-scraped postings',
        chose: 'Update the score, but keep applied, rejected and other review statuses',
        rejected: 'Overwriting the record on every scrape',
        why: 'Your review decisions are not undone by the next run',
      },
    ],
    testing: [
      'pytest with respx for HTTP mocking and pytest-asyncio: scrapers, scoring, deduplication, the database, CLI commands and notifications.',
      'A dry-run mode scrapes and scores without writing to the database or sending notifications.',
    ],
    delivery: [
      'Packaged with Hatchling and installed with pip as the dev-job-radar command.',
      'Scheduling uses launchd on macOS; on Windows, Task Scheduler runs it after manual dry runs work.',
    ],
    next: [
      'Run the pytest suite in CI on every push; the repository has none yet.',
      'Built-in scheduling on Windows, which is macOS-only today.',
    ],
  },
};
