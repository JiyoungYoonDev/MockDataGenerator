'use client';

import { useEffect, useMemo, useState } from 'react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';

import SortableRow from './components/SortableRow';

function uid() {
  return crypto.randomUUID();
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? 'http://localhost:8000';

export default function Home() {
  const [count, setCount] = useState(100);
  const [generators, setGenerators] = useState([]);
  const [rows, setRows] = useState([
    { id: uid(), fieldName: 'id', typeKey: 'uuid', blankPercent: 0 },
    {
      id: uid(),
      fieldName: 'first_name',
      typeKey: 'fullName',
      blankPercent: 0,
    },
    { id: uid(), fieldName: 'email', typeKey: 'email', blankPercent: 0 },
  ]);

  const generatorMap = useMemo(() => {
    const m = new Map();
    generators.forEach((g) => m.set(g.key, g));
    return m;
  }, [generators]);

  useEffect(() => {
    async function load() {
      const res = await fetch(`${API_BASE}/v1/generators`);
      const json = await res.json();
      if (json?.success) setGenerators(json.data ?? []);
      else setGenerators([]);
    }
    load().catch(() => setGenerators([]));
  }, []);

  function addRow() {
    setRows((prev) => [
      ...prev,
      {
        id: uid(),
        fieldName: '',
        typeKey: generators[0]?.key ?? 'uuid',
        blankPercent: 0,
      },
    ]);
  }

  function removeRow(id) {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  function updateRow(id, patch) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  function onDragEnd(event) {
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;

    setRows((items) => {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over.id);
      return arrayMove(items, oldIndex, newIndex);
    });
  }

  async function generate() {
    const payload = {
      count,
      output: 'json',
      fields: rows.map((r) => ({
        fieldName: (r.fieldName || '').trim(),
        typeKey: r.typeKey,
        options: { blankPercent: r.blankPercent },
      })),
    };
    console.log('Generate payload:', payload);
    alert(
      'Payload is ready. Next step: connect POST /v1/generate (check console).'
    );
  }

  return (
    <div className='min-h-screen bg-zinc-950 text-zinc-100 p-8'>
      <div className='mx-auto max-w-5xl space-y-6'>
        <header className='flex flex-col gap-2'>
          <h1 className='text-2xl font-semibold'>
            DataForge – Fake Data Builder
          </h1>
          <p className='text-sm text-zinc-400'>
            Define fields (name/type/options) and generate {'{JSON/CSV/SQL}'}{' '}
            datasets.
          </p>
        </header>

        <section className='flex items-center gap-3'>
          <label className='text-sm text-zinc-300'>Rows</label>
          <input
            type='number'
            min={1}
            max={10000}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className='w-28 rounded-lg bg-zinc-900 border border-zinc-800 px-3 py-2 text-sm'
          />
          <span className='text-xs text-zinc-500'>1–10,000</span>
          <div className='flex-1' />
          <button
            onClick={generate}
            className='rounded-lg bg-zinc-100 text-zinc-900 px-4 py-2 text-sm font-medium hover:bg-white'
          >
            Generate
          </button>
        </section>

        <section className='rounded-2xl border border-zinc-800 bg-zinc-900/40 overflow-hidden'>
          <div className='grid grid-cols-[1.2fr_1fr_0.8fr_60px] gap-0 border-b border-zinc-800 bg-zinc-900 px-4 py-3 text-xs uppercase tracking-wide text-zinc-400'>
            <div>Field Name</div>
            <div>Type</div>
            <div>Options</div>
            <div />
          </div>

          <DndContext collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext
              items={rows.map((r) => r.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className='divide-y divide-zinc-800'>
                {rows.map((r) => {
                  const desc = generatorMap.get(r.typeKey)?.description;

                  return (
                    <SortableRow key={r.id} id={r.id}>
                      <div className='px-4 py-3'>
                        <div className='grid grid-cols-[1.2fr_1fr_0.8fr_60px] gap-3 items-center'>
                          <input
                            value={r.fieldName}
                            onChange={(e) =>
                              updateRow(r.id, { fieldName: e.target.value })
                            }
                            placeholder='e.g. first_name'
                            className='rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm'
                          />

                          <select
                            value={r.typeKey}
                            onChange={(e) =>
                              updateRow(r.id, { typeKey: e.target.value })
                            }
                            className='rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm'
                          >
                            {generators.length === 0 ? (
                              <option value={r.typeKey}>{r.typeKey}</option>
                            ) : (
                              generators.map((g) => (
                                <option key={g.key} value={g.key}>
                                  {g.label}
                                </option>
                              ))
                            )}
                          </select>

                          <div className='flex items-center gap-2'>
                            <span className='text-xs text-zinc-400'>blank</span>
                            <input
                              type='number'
                              min={0}
                              max={100}
                              value={r.blankPercent}
                              onChange={(e) =>
                                updateRow(r.id, {
                                  blankPercent: Number(e.target.value),
                                })
                              }
                              className='w-20 rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm'
                            />
                            <span className='text-xs text-zinc-400'>%</span>
                          </div>

                          <button
                            onClick={() => removeRow(r.id)}
                            className='rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm hover:bg-zinc-900'
                            title='Remove'
                          >
                            ✕
                          </button>
                        </div>

                        {desc ? (
                          <div className='mt-2 text-xs text-zinc-500'>
                            {desc}
                          </div>
                        ) : null}
                      </div>
                    </SortableRow>
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>

          <div className='flex gap-3 px-4 py-4 border-t border-zinc-800 bg-zinc-900/40'>
            <button
              onClick={addRow}
              className='rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2 text-sm hover:bg-zinc-900'
            >
              + Add another field
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
