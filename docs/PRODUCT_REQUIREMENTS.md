# Product Requirements (Initial Baseline)

**Status:** Draft for stakeholder validation  
**Scope:** First usable pilot of JuulVision

## 1. Product problem

Architectural and construction projects generate fragmented information across people, documents, tasks, meetings and design disciplines. Teams need a shared and controlled workspace to understand project progress, responsibility, current information and decisions.

The supplied prototypes support this direction: the Replit application includes project, document, meeting, task, user, search and audit screens; the SBT-VALTUS demo explores document access levels, role permissions and logged actions.

## 2. Users and roles

- Organization owner / administrator
- Executive / principal
- Project manager
- Architect and specialist consultant
- Contractor / subcontractor / supplier
- Document controller
- Client / client representative
- External reviewer / read-only viewer

An individual may have different project roles on different projects. Organization-level administration and project-level permissions must remain separate.

## 3. Core pilot journeys

### A. Establish a project
1. An authenticated organization member creates a project.
2. The project receives a name, reference, description, status and dates.
3. An authorized project administrator invites or assigns project members.
4. The project dashboard displays its current status and next actions.

### B. Manage work
1. A project manager creates tasks and assigns an owner.
2. Tasks have a status, priority and optional due date.
3. Members update permitted task fields.
4. The dashboard surfaces overdue, blocked and upcoming work.

### C. Control documents
1. An authorized member uploads a document to private project storage.
2. Metadata records title, discipline/type, revision, uploader and status.
3. A permitted reviewer can record a review outcome and comments.
4. New revisions remain traceable; previous versions are not silently overwritten.
5. Access is checked before a file is downloaded or previewed.

### D. Trace activity
Important events such as project creation, membership changes, task updates, document uploads and review decisions create audit events. Audit records are written by trusted server-side/database mechanisms, not by trusting a browser-supplied actor identity.

### E. Coordinate meetings (next increment)
Meetings have a project, schedule, organizer, attendees, agenda and minutes. Meeting actions can be assigned, tracked and linked to tasks.

## 4. Functional requirements

| ID | Requirement | Priority |
|---|---|---:|
| AUTH-01 | Users can sign in and sign out securely | P0 |
| ORG-01 | A user can belong to an organization | P0 |
| ORG-02 | Organization roles are distinct from project roles | P0 |
| PROJ-01 | Authorized users can create and view projects | P0 |
| PROJ-02 | Project access is restricted to project members and explicitly authorised organization admins | P0 |
| TASK-01 | Members can view project tasks according to permissions | P0 |
| TASK-02 | Authorized members can create and update tasks | P0 |
| DOC-01 | Documents are stored in private storage | P0 |
| DOC-02 | Document metadata and revisions are traceable | P0 |
| AUD-01 | Important actions create server-controlled audit events | P0 |
| MEET-01 | Users can manage meetings and action items | P1 |
| CLIENT-01 | Clients see only explicitly shared project information | P1 |
| SEARCH-01 | Search respects the same access rules as the underlying records | P1 |
| BIM-01 | IFC model references and BCF issues can be associated with projects | P2 |

## 5. Non-functional requirements

- **Security:** least privilege, RLS, server-side authorization, private storage, secret hygiene.
- **Tenant isolation:** no cross-organization or cross-project data leakage.
- **Reliability:** database constraints, migration discipline, clear error handling and backups appropriate to the pilot.
- **Usability:** responsive layouts, accessible controls, understandable empty/loading/error states.
- **Performance:** paginate potentially large lists and avoid loading full file contents into ordinary database queries.
- **Traceability:** capture actor, action, target, timestamp and relevant metadata for important events.
- **Maintainability:** domain-oriented modules, typed boundaries and automated checks.

## 6. Out of scope for the pilot

- Replacing Revit, Archicad or other authoring applications.
- Full collaborative editing of 3D/BIM models.
- Public-by-default project or document links.
- Legal claims of immutable audit records without an appropriate independently reviewed design.
- Premature microservices, complex event streaming or paid infrastructure before product validation.

## 7. Acceptance criteria for the first pilot

- A user can authenticate and reach only the organizations/projects they are entitled to access.
- An organization can be created with its creator safely assigned as owner.
- A project creator receives the appropriate project-admin membership.
- A project member can create and update permitted tasks.
- A document upload is stored privately and its metadata is saved.
- A non-member cannot read project data or obtain a document download URL.
- Important actions are recorded with server-derived actor identity.
- The application builds successfully and the core flows are tested in a preview deployment.

## 8. Open product decisions

Confirm with stakeholders before finalizing implementation:
- Which organization(s) and project types are in the first pilot?
- Which role names and permissions are mandatory?
- Are client users invited into the same workspace or given a separate portal?
- Which document disciplines, revision conventions and approval states are required?
- Is IFC viewing required in the pilot, or can it be a later proof of concept?
