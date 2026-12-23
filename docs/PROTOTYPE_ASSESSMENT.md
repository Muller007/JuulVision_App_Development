# Prototype Assessment

## Sources reviewed

This assessment is based on the supplied Replit export (`Recent-Work.zip`), the supplied SBT-VALTUS HTML prototype, and the current repository starter.

## Product signals in the prototypes

### Replit workspace: Juul Vision

The React/Vite prototype contains a broad project-delivery workspace with:
- Executive dashboard and project portfolio.
- Project detail pages and project-level tasks.
- Controlled document register with discipline, revision and status fields.
- Meetings and meeting actions.
- User/team management and role-oriented navigation.
- Audit log and AI-powered document search.
- Shared UI primitives and a generated API client/types package.

The workspace also contains an Express/API and Drizzle-oriented monorepo structure. Its existing contracts and workflows should be treated as valuable discovery material, not discarded during migration.

### SBT-VALTUS construction governance prototype

The standalone HTML prototype demonstrates a focused governance workflow:
- Role simulation for Principal Architect, Procurement Lead and Site Contractor.
- Permission checks for document access, posting, approvals, stage sign-off, audit export and user administration.
- A document vault with classification levels.
- An access matrix.
- A live activity trail recording both successful and denied attempts.
- A simple hash-chain demonstration with a tamper simulation and verification action.

This is a useful interaction and domain proof-of-concept. Its browser-side role state, in-memory log and non-cryptographic hash function are demonstrations only; they are not authentication, authorization or tamper-proof audit infrastructure.

## Consolidated product direction

JuulVision should be built as an architectural project-delivery and governance platform. The product's centre of gravity is the controlled lifecycle of project information: projects, participants, tasks, meetings, documents, reviews, approvals, permissions and traceable activity.

The SBT-VALTUS governance concepts should become first-class capabilities inside JuulVision rather than a disconnected app. BIM coordination should be integrated through open formats and references, without attempting to replace authoring tools such as Revit or Archicad.

## Prototype-to-product mapping

| Prototype capability | Product destination | Treatment |
|---|---|---|
| Executive dashboard | Portfolio and project overview | Retain; connect to real metrics |
| Projects and project detail | Project workspace | Retain; add organization/project scoping |
| Tasks | Work management | Retain; formalize assignment and status rules |
| Documents and revisions | Document control | Retain; move binary files to private storage |
| Meetings and actions | Coordination | Retain; link decisions and actions to projects |
| User management | Identity and membership | Replace local/demo identity with Supabase Auth |
| AI search | Information discovery | Phase after secure document indexing and access filtering |
| Access matrix | Policy and permissions | Retain concept; enforce in database and server |
| Audit chain demo | Audit and governance | Replace in-memory hash demo with append-only server/database events and monitored export |

## Important gaps to resolve before feature expansion

1. Confirm the authoritative product name and whether SBT-VALTUS is the first customer/demo workspace or a named product module.
2. Confirm the first real customer workflow and which roles need to collaborate.
3. Define document classification levels, review states, approval authority and client visibility.
4. Inspect and map the Replit API endpoints and data model before migrating any live data.
5. Decide whether the first release needs actual file uploads or can begin with metadata and controlled sample files.
6. Define the evidence and retention expectations for audit records. A database append-only policy is a baseline, not a legal immutability guarantee.

## Migration principle

Do not bulk-copy the Replit workspace into the new Next.js app. First map each route, component, API operation and database entity to the target domain. Preserve useful UI patterns and tested business workflows while replacing prototype-only identity, persistence and authorization.
