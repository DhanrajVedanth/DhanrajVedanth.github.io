# Dhanraj Vedanth Raghunathan

[Engineering portfolio](https://dhanrajvedanth.github.io/)

The site has eight engineering case studies with architecture diagrams. Each case study includes component and boundary views, sequence views for the critical paths, and the failure and recovery behaviour of the design. The diagrams describe design at a conceptual level: components, boundaries and how hard problems were handled. They contain no customer data, credentials, identifiers or internal endpoints.

The one-page résumé is available as a [text-selectable PDF](resume.pdf) and [matching LaTeX source](resume.tex).

## Structure

- `assets/data.js`: case-study text, status labels and stack tags.
- `assets/arch/*.js`: one module per system, each exporting its diagrams as plain data (components on a column/row grid, edges, zones, walkthrough steps, failure cases).
- `assets/arch/engine.js`: layout and SVG rendering for flow and sequence diagrams.
- `assets/app.js`: routing and page rendering.

It is a static site with no build step. To preview locally, serve the repository root with any static file server.
