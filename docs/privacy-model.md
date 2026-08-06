# Profile privacy model

Each field group is `PUBLIC`, `MEMBERS_ONLY`, or `PRIVATE`. Anonymous visitors receive public fields only. Active signed-in members additionally receive member-only fields. Owners and administrators may inspect private fields through authorized private flows. Phone and age default private; last-active and travel preferences default members-only.

The public-profile service applies privacy before data reaches Route Handlers, Server Components, or metadata. Discoverability set to private makes a profile unavailable. Account status and soft deletion are evaluated before projection. Social-link visibility is evaluated at section and link level.

Exact coordinates, private addresses, birth dates, email, authentication material, audit data, verification evidence, and verification review notes are never public. Approved verification types may appear as badges, but profile APIs cannot create or approve them.
