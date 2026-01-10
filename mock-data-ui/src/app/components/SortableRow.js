'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export default function SortableRow({ id, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.85 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className='relative'>
      <button
        type='button'
        {...attributes}
        {...listeners}
        className='absolute left-4 top-4 z-10 cursor-grab select-none text-zinc-500 active:cursor-grabbing'
        title='Drag to reorder'
        aria-label='Drag to reorder'
      >
        ⠿
      </button>

      <div className='pl-9'>{children}</div>
    </div>
  );
}
