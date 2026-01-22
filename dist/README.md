# Grafana RackTables Panel (frontend scaffold)

This is a minimal frontend scaffold for a Grafana panel that visualizes racks/cabinets using data pulled from a MySQL RackTables database via a Grafana MySQL datasource.

Quick start

1. Install dependencies:

```bash
cd /workspace/grafana-racktables-panel
npm install
```

2. Run in dev mode (requires `grafana-toolkit` and a Grafana dev setup):

```bash
npm run dev
```

Usage notes

- The panel provides a SQL text box and a datasource selector. Use the MySQL datasource configured in Grafana and run a query that returns `id,name,units` columns for racks.
- If the Grafana runtime/datasource API doesn't allow frontend queries for your MySQL plugin, use this scaffold to render mocked data and extend with a backend proxy if needed.

Files created

- [package.json](package.json) — dependencies and scripts
- [plugin.json](plugin.json) — plugin metadata
- [src/module.tsx](src/module.tsx) — panel entry and query UI
- [src/components/RackView.tsx](src/components/RackView.tsx) — simple SVG rack renderer
