# BIM Integration Strategy

## Principle
JuulVision coordinates BIM information and project delivery; it does not become a BIM authoring application.

## Recommended sequence
1. Store model metadata and controlled file versions.
2. Prove IFC viewing in the browser using a maintained open-source viewer/engine such as That Open Engine.
3. Define model versioning and access permissions.
4. Add BCF issue exchange so users can create, assign, discuss and close model-related issues.
5. Evaluate Autodesk Platform Services only if real client workflows require Autodesk cloud services, Revit-centric access or additional conversion capabilities.

## Requirements to validate
- Supported IFC versions and model sizes.
- Browser performance and device requirements.
- Model access and project permission mapping.
- Model version comparison / replacement process.
- BCF issue fields, viewpoints, snapshots and status lifecycle.
- Whether clients need read-only model access.
- Hosting, conversion, storage and API costs.

## Do not promise yet
- Full Revit editing in the browser.
- Universal compatibility with every authoring platform.
- Real-time multi-user model authoring.
- Automatic model correctness or clash detection without a defined engine and workflow.

Run a proof of concept against representative JUUL project models before selecting the final BIM stack.
