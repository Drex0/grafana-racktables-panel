import React, { useEffect, useState } from 'react';
import { PanelProps, PanelPlugin } from '@grafana/data';
import { getDataSourceSrv } from '@grafana/runtime';
import { RackView } from './components/RackView';

interface Props extends PanelProps<any> {}

type Rack = {
  id: string | number;
  name: string;
  units: number;
};

export const RackPanel: React.FC<Props> = ({ width, height }) => {
  const [datasources, setDatasources] = useState<any[]>([]);
  const [selectedDs, setSelectedDs] = useState<string>('');
  const [sql, setSql] = useState<string>('SELECT id, name, units FROM racks ORDER BY name;');
  const [racks, setRacks] = useState<Rack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const list = await (getDataSourceSrv() as any).getAll();
        if (!mounted) {
          return;
        }
        setDatasources(list.map((d: any) => ({ value: d.name, label: d.name })));
        if (list.length > 0) {
          setSelectedDs(list[0].name);
        }
      } catch (e) {
        // ignore - Grafana runtime may differ
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const runSql = async () => {
    setLoading(true);
    setError(null);
    try {
      const ds = await (getDataSourceSrv() as any).get(selectedDs);
      if (!ds || !ds.query) {
        throw new Error('Datasource does not support query() from frontend');
      }

      const resp = await ds.query({
        targets: [
          {
            refId: 'A',
            rawSql: sql,
            format: 'table',
          },
        ],
      });

      // Parse a simple table result into racks array (expects columns id,name,units)
      const frames = resp?.data || resp;
      if (!frames || frames.length === 0) {
        setRacks([]);
        setLoading(false);
        return;
      }

      const first = frames[0];
      const cols = first.fields?.map((f: any) => f.name) || [];
      const rows = first.length ? first : first.rows || [];

      // Build racks from rows
      const parsed: Rack[] = [];
      if (first.length && first.length > 0 && first.get) {
        // DataFrame-like API
        for (let i = 0; i < first.length; i++) {
          const id = first.get(i, cols.indexOf('id')) ?? first.get(i, 0);
          const name = first.get(i, cols.indexOf('name')) ?? '';
          const units = first.get(i, cols.indexOf('units')) ?? 42;
          parsed.push({ id, name, units });
        }
      } else if (first.rows) {
        for (const r of first.rows) {
          const id = r[cols.indexOf('id')];
          const name = r[cols.indexOf('name')];
          const units = r[cols.indexOf('units')];
          parsed.push({ id, name, units });
        }
      } else if (Array.isArray(rows)) {
        for (const r of rows) {
          parsed.push({ id: r[0], name: r[1], units: r[2] || 42 });
        }
      }

      setRacks(parsed);
    } catch (err: any) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width, height, padding: 8 }}>
      <div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label>
            Datasource
            <select value={selectedDs} onChange={(e) => setSelectedDs((e.target as HTMLSelectElement).value)} style={{ marginLeft: 8 }}>
              {datasources.map((d: any) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </label>

          <input value={sql} onChange={(e) => setSql((e.target as HTMLInputElement).value)} style={{ flex: '1 1 auto' }} />
          <button onClick={runSql} disabled={loading}>
            {loading ? 'Running...' : 'Run SQL'}
          </button>
        </div>
        {error && <div style={{ color: 'var(--error-9)', marginTop: 8 }}>{error}</div>}
      </div>

      <div style={{ marginTop: 12 }}>
        <RackView racks={racks} />
      </div>
    </div>
  );
};

export const plugin = new PanelPlugin(RackPanel as any);
