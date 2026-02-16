import React, { useCallback, useRef, useState } from 'react';
import './App.css';

const CELL = 50;
const GAP = 2;
const STEP = CELL + GAP;
const INITIAL_SIZE = 4;

const createRow = (cols, idRef) => Array.from({ length: cols }, () => ({ id: idRef.current++ }));

const createGrid = (rows, cols, idRef) =>
  Array.from({ length: rows }, () => createRow(cols, idRef));

const DynamicTable = () => {
  const cellIdCounter = useRef(1);
  const [grid, setGrid] = useState(
    () => createGrid(INITIAL_SIZE, INITIAL_SIZE, cellIdCounter)
  );

  // Стан для кнопок видалення
  const [hoverRow, setHoverRow] = useState(null);
  const [hoverCol, setHoverCol] = useState(null);
  const wrapperRef = useRef(null);
  const gridRef = useRef(null);

  const rowsCount = grid.length;
  const colsCount = grid[0]?.length ?? 0;
  const isRowDeleteVisible = hoverRow !== null && rowsCount > 1;
  const isColDeleteVisible = hoverCol !== null && colsCount > 1;

  // Логіка додавання/видалення
  const addRow = useCallback(() => {
    setGrid(prev => [...prev, createRow(colsCount, cellIdCounter)]);
  }, [colsCount]);

  const addCol = useCallback(() => {
    setGrid(prev => prev.map(row => [...row, { id: cellIdCounter.current++ }]));
  }, []);

  const delRow = useCallback((index) => {
    if (rowsCount > 1) {
      setGrid(prev => prev.filter((_, i) => i !== index));
      setHoverRow(null);
    }
  }, [rowsCount]);

  const delCol = useCallback((index) => {
    if (colsCount > 1) {
      setGrid(prev => prev.map(row => row.filter((_, i) => i !== index)));
      setHoverCol(null);
    }
  }, [colsCount]);

  const handleGridMouseMove = useCallback((event) => {
    const cell = event.target.closest('.cell');
    if (!cell || !gridRef.current || !gridRef.current.contains(cell)) {
      setHoverRow(null);
      setHoverCol(null);
      return;
    }
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    if (Number.isNaN(row) || Number.isNaN(col)) return;

    if (row !== hoverRow) setHoverRow(row);
    if (col !== hoverCol) setHoverCol(col);
  }, [hoverRow, hoverCol]);

  const handleWrapperMouseLeave = useCallback(() => {
    setHoverRow(null);
    setHoverCol(null);
  }, []);

  const handleGridMouseLeave = useCallback((event) => {
    const nextTarget = event.relatedTarget;
    if (nextTarget && wrapperRef.current && wrapperRef.current.contains(nextTarget)) {
      return;
    }
    setHoverRow(null);
    setHoverCol(null);
  }, []);

  return (
    <div
      className="wrapper"
      ref={wrapperRef}
      onMouseLeave={handleWrapperMouseLeave}
    >
      {/* Кнопки додавання */}
      <button className="btn add add-col" onClick={addCol}>+</button>
      <button className="btn add add-row" onClick={addRow}>+</button>

      {/* Кнопки видалення (показуються по умові) */}
      {isRowDeleteVisible && (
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

      {isColDeleteVisible && (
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
        onMouseLeave={handleGridMouseLeave}
      >
        {grid.map((row, rIdx) =>
          row.map((cell, cIdx) => (
              <div
                  key={cell.id}
                  className="cell"
                  data-row={rIdx}
                  data-col={cIdx}
              >
              </div>
          ))
          )}
      </div>
    </div>
  );
};

export default DynamicTable;
