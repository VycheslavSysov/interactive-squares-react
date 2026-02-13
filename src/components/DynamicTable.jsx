import React, { useRef, useState } from 'react';
import './App.css';

const CELL = 50;
const GAP = 2;
const STEP = CELL + GAP;
const INITIAL_SIZE = 4;

const DynamicTable = () => {
  // Стан таблиці: масив масивів з об'єктами (клітинками)
  const [rowIds, setRowIds] = useState(
    () => Array.from({ length: INITIAL_SIZE }, (_, i) => i + 1)
  );
  const [colIds, setColIds] = useState(
    () => Array.from({ length: INITIAL_SIZE }, (_, i) => i + 1)
  );
  const cellIdCounter = useRef(1);
  const [grid, setGrid] = useState(
    () => Array.from(
      { length: INITIAL_SIZE },
      () => Array.from({ length: INITIAL_SIZE }, () => ({ id: cellIdCounter.current++ }))
    )
  );
  const rowIdCounter = useRef(INITIAL_SIZE + 1);
  const colIdCounter = useRef(INITIAL_SIZE + 1);

  // Стан для кнопок видалення
  const [hoverRow, setHoverRow] = useState(null);
  const [hoverCol, setHoverCol] = useState(null);
  const wrapperRef = useRef(null);
  const gridRef = useRef(null);

  const rowsCount = rowIds.length;
  const colsCount = colIds.length;

  // Логіка додавання/видалення
  const addRow = () => {
    const newRowId = rowIdCounter.current++;
    setRowIds(prev => [...prev, newRowId]);
    setGrid(prev => [
      ...prev,
      Array.from({ length: colsCount }, () => ({ id: cellIdCounter.current++ })),
    ]);
  };

  const addCol = () => {
    const newColId = colIdCounter.current++;
    setColIds(prev => [...prev, newColId]);
    setGrid(prev => prev.map(row => [...row, { id: cellIdCounter.current++ }]));
  };

  const delRow = (index) => {
    if (rowsCount > 1) {
      setRowIds(prev => prev.filter((_, i) => i !== index));
      setGrid(prev => prev.filter((_, i) => i !== index));
      setHoverRow(null);
    }
  };

  const delCol = (index) => {
    if (colsCount > 1) {
      setColIds(prev => prev.filter((_, i) => i !== index));
      setGrid(prev => prev.map(row => row.filter((_, i) => i !== index)));
      setHoverCol(null);
    }
  };

  const handleGridMouseMove = (event) => {
    const cell = event.target.closest('.cell');
    if (!cell || !gridRef.current || !gridRef.current.contains(cell)) return;
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    if (Number.isNaN(row) || Number.isNaN(col)) return;

    if (row !== hoverRow) setHoverRow(row);
    if (col !== hoverCol) setHoverCol(col);
  };

  return (
    <div
      className="wrapper"
      ref={wrapperRef}
      onMouseLeave={() => { setHoverRow(null); setHoverCol(null); }}
    >
      {/* Кнопки додавання */}
      <button className="btn add add-col" onClick={addCol}>+</button>
      <button className="btn add add-row" onClick={addRow}>+</button>

      {/* Кнопки видалення (показуються по умові) */}
      {hoverRow !== null && rowsCount > 1 && (
        <button
          className="btn del del-row"
          style={{ display: 'block', transform: `translateY(${hoverRow * STEP}px)` }}
          data-row={hoverRow}
          onClick={(event) => {
            const row = Number(event.currentTarget.dataset.row);
            if (!Number.isNaN(row)) delRow(row);
          }}
        >−</button>
      )}

      {hoverCol !== null && colsCount > 1 && (
        <button
          className="btn del del-col"
          style={{ display: 'block', transform: `translateX(${hoverCol * STEP}px)` }}
          data-col={hoverCol}
          onClick={(event) => {
            const col = Number(event.currentTarget.dataset.col);
            if (!Number.isNaN(col)) delCol(col);
          }}
        >−</button>
      )}

      {/* Сітка */}
      <div
        className="grid"
        ref={gridRef}
        style={{ gridTemplateColumns: `repeat(${colsCount}, ${CELL}px)` }}
        onMouseMove={handleGridMouseMove}
        onMouseLeave={(event) => {
          const nextTarget = event.relatedTarget;
          if (nextTarget && wrapperRef.current && wrapperRef.current.contains(nextTarget)) {
            return;
          }
          setHoverRow(null);
          setHoverCol(null);
        }}
      >
        {grid.map((row, rIdx) =>
          row.map((cell, cIdx) => (
              <div
                  key={cell.id}
                  className="cell"
                  data-row={rIdx}
                  data-col={cIdx}
              >
                {/*<span className="cell-label">{rowIds[rIdx]},{colIds[cIdx]}</span>*/}
              </div>
          ))
          )}
      </div>
    </div>
  );
};

export default DynamicTable;
